import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

const dataFilePath = path.join(process.cwd(), "data", "rooms.json");

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

async function ensureDataFile() {
  await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
  try {
    await fs.access(dataFilePath);
  } catch {
    await fs.writeFile(dataFilePath, "[]", "utf8");
  }
}

async function readRawRooms() {
  await ensureDataFile();
  const raw = await fs.readFile(dataFilePath, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function writeRawRooms(rooms) {
  await ensureDataFile();
  await fs.writeFile(dataFilePath, `${JSON.stringify(rooms, null, 2)}\n`, "utf8");
}

function normalizeAmenities(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeRoomInput(payload, { partial = false } = {}) {
  const cleaned = {
    title: payload.title ? String(payload.title).trim() : "",
    area: payload.area ? String(payload.area).trim() : "",
    nearbyCollege: payload.nearbyCollege ? String(payload.nearbyCollege).trim() : "",
    distanceKm: toNumber(payload.distanceKm),
    rent: toNumber(payload.rent),
    roomType: payload.roomType ? String(payload.roomType).trim() : "",
    availability: payload.availability ? String(payload.availability).trim() : "",
    genderPreference: payload.genderPreference
      ? String(payload.genderPreference).trim()
      : "Any",
    amenities: normalizeAmenities(payload.amenities),
    description: payload.description ? String(payload.description).trim() : "",
    contactName: payload.contactName ? String(payload.contactName).trim() : "",
    contactPhone: payload.contactPhone ? String(payload.contactPhone).trim() : ""
  };

  const requiredKeys = [
    "title",
    "area",
    "nearbyCollege",
    "distanceKm",
    "rent",
    "roomType",
    "availability",
    "contactName",
    "contactPhone"
  ];

  if (!partial) {
    const missing = requiredKeys.filter((key) => {
      const value = cleaned[key];
      if (typeof value === "number") {
        return !(Number.isFinite(value) && value > 0);
      }
      return !value;
    });
    if (missing.length) {
      throw new Error(`Missing or invalid fields: ${missing.join(", ")}`);
    }
  }

  if (cleaned.distanceKm !== null && cleaned.distanceKm <= 0) {
    throw new Error("Distance must be greater than 0.");
  }

  if (cleaned.rent !== null && cleaned.rent <= 0) {
    throw new Error("Rent must be greater than 0.");
  }

  if (partial) {
    const next = {};
    Object.keys(payload || {}).forEach((key) => {
      if (cleaned[key] !== undefined && cleaned[key] !== null) {
        next[key] = cleaned[key];
      }
    });
    return next;
  }

  return cleaned;
}

function applyFilters(rooms, filters) {
  const searchText = String(filters.search || "").trim().toLowerCase();
  const maxRent = toNumber(filters.maxRent);
  const maxDistance = toNumber(filters.maxDistance);
  const roomType = String(filters.roomType || "all");
  const availability = String(filters.availability || "all");
  const sortBy = String(filters.sortBy || "distance");

  let filtered = [...rooms];

  if (searchText) {
    filtered = filtered.filter((room) => {
      const haystack = [
        room.title,
        room.area,
        room.nearbyCollege,
        room.roomType,
        room.description,
        ...(room.amenities || [])
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(searchText);
    });
  }

  if (maxRent !== null) {
    filtered = filtered.filter((room) => room.rent <= maxRent);
  }

  if (maxDistance !== null) {
    filtered = filtered.filter((room) => room.distanceKm <= maxDistance);
  }

  if (roomType !== "all") {
    filtered = filtered.filter((room) => room.roomType === roomType);
  }

  if (availability !== "all") {
    filtered = filtered.filter((room) => room.availability === availability);
  }

  switch (sortBy) {
    case "price_low":
      filtered.sort((a, b) => a.rent - b.rent);
      break;
    case "price_high":
      filtered.sort((a, b) => b.rent - a.rent);
      break;
    case "newest":
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    default:
      filtered.sort((a, b) => a.distanceKm - b.distanceKm);
      break;
  }

  return filtered;
}

export async function getRooms(filters = {}) {
  const rooms = await readRawRooms();
  return applyFilters(rooms, filters);
}

export async function getRoomById(id) {
  const rooms = await readRawRooms();
  return rooms.find((room) => room.id === id) || null;
}

export async function createRoom(payload) {
  const rooms = await readRawRooms();
  const normalized = normalizeRoomInput(payload);
  const room = {
    id: randomUUID(),
    ...normalized,
    createdAt: new Date().toISOString()
  };
  rooms.unshift(room);
  await writeRawRooms(rooms);
  return room;
}

export async function updateRoom(id, payload) {
  const rooms = await readRawRooms();
  const index = rooms.findIndex((room) => room.id === id);
  if (index === -1) {
    return null;
  }

  const normalizedPatch = normalizeRoomInput(payload, { partial: true });
  const updated = {
    ...rooms[index],
    ...normalizedPatch
  };

  const validated = normalizeRoomInput(updated);
  rooms[index] = {
    ...rooms[index],
    ...validated
  };

  await writeRawRooms(rooms);
  return rooms[index];
}

export async function deleteRoom(id) {
  const rooms = await readRawRooms();
  const next = rooms.filter((room) => room.id !== id);
  if (next.length === rooms.length) {
    return false;
  }
  await writeRawRooms(next);
  return true;
}
