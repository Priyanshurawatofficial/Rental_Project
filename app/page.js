"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const defaultFilters = {
  search: "",
  maxRent: "15000",
  maxDistance: "8",
  roomType: "all",
  availability: "all",
  sortBy: "distance"
};

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function createQuery(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== "all") {
      params.set(key, String(value));
    }
  });
  return params.toString();
}

export default function HomePage() {
  const [filters, setFilters] = useState(defaultFilters);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRooms(currentFilters) {
    try {
      setLoading(true);
      setError("");
      const query = createQuery(currentFilters);
      const response = await fetch(`/api/rooms${query ? `?${query}` : ""}`, {
        cache: "no-store"
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || "Unable to load rooms right now.");
      }
      setRooms(payload.rooms || []);
    } catch (requestError) {
      setError(requestError.message);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRooms(filters);
    }, 220);

    return () => clearTimeout(timer);
  }, [filters]);

  const averageDistance = useMemo(() => {
    if (!rooms.length) {
      return 0;
    }
    const total = rooms.reduce((sum, room) => sum + room.distanceKm, 0);
    return (total / rooms.length).toFixed(1);
  }, [rooms]);

  const resultLabel = rooms.length === 1 ? "room" : "rooms";

  return (
    <>
      <section className="hero-card">
        <h1>Find nearby rooms around your college without roaming street by street</h1>
        <p>
          Search verified student rentals, filter by budget and distance, and directly contact owners.
        </p>
        <div className="filters-grid">
          <label className="field">
            <span>Search by area, college, or amenity</span>
            <input
              type="text"
              placeholder="e.g. WiFi, Laxmi Nagar, Medical Campus"
              value={filters.search}
              onChange={(event) =>
                setFilters((previous) => ({ ...previous, search: event.target.value }))
              }
            />
          </label>
          <label className="field">
            <span>Max Rent (₹)</span>
            <input
              type="number"
              min="3000"
              step="500"
              value={filters.maxRent}
              onChange={(event) =>
                setFilters((previous) => ({ ...previous, maxRent: event.target.value }))
              }
            />
          </label>
          <label className="field">
            <span>Max Distance (km)</span>
            <input
              type="number"
              min="1"
              step="1"
              value={filters.maxDistance}
              onChange={(event) =>
                setFilters((previous) => ({ ...previous, maxDistance: event.target.value }))
              }
            />
          </label>
          <label className="field">
            <span>Room Type</span>
            <select
              value={filters.roomType}
              onChange={(event) =>
                setFilters((previous) => ({ ...previous, roomType: event.target.value }))
              }
            >
              <option value="all">All</option>
              <option value="Single">Single</option>
              <option value="Shared">Shared</option>
              <option value="Studio">Studio</option>
            </select>
          </label>
          <label className="field">
            <span>Availability</span>
            <select
              value={filters.availability}
              onChange={(event) =>
                setFilters((previous) => ({ ...previous, availability: event.target.value }))
              }
            >
              <option value="all">Any Time</option>
              <option value="Immediate">Immediate</option>
              <option value="Within 7 days">Within 7 days</option>
              <option value="From next month">From next month</option>
            </select>
          </label>
          <label className="field">
            <span>Sort By</span>
            <select
              value={filters.sortBy}
              onChange={(event) =>
                setFilters((previous) => ({ ...previous, sortBy: event.target.value }))
              }
            >
              <option value="distance">Nearest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="newest">Latest Listings</option>
            </select>
          </label>
        </div>
      </section>

      <section className="meta-row">
        <p>
          {loading ? "Loading..." : `${rooms.length} ${resultLabel} found`}
        </p>
        <p>{rooms.length ? `Average distance: ${averageDistance} km` : "Adjust filters to find rooms"}</p>
      </section>

      {error ? (
        <div className="status-box error">{error}</div>
      ) : null}

      {!loading && rooms.length === 0 && !error ? (
        <section className="empty-state">
          <p>No matching rooms found right now. Try increasing budget or max distance.</p>
          <p>
            You can also add a new listing from <Link href="/post-room">Post a Room</Link>.
          </p>
        </section>
      ) : null}

      <section className="room-grid">
        {rooms.map((room) => (
          <article className="room-card" key={room.id}>
            <div className="room-strip">{room.roomType} Room</div>
            <div className="room-body">
              <div className="room-title-row">
                <h2>{room.title}</h2>
                {room.availability === "Immediate" ? (
                  <span className="badge available-now">Ready</span>
                ) : null}
              </div>
              <p className="location-text">
                {room.area} • {room.distanceKm} km from {room.nearbyCollege}
              </p>
              <p className="price-text">
                {currency(room.rent)} <small>/ month</small>
              </p>
              <p className="room-muted">
                {room.genderPreference} • {room.availability}
              </p>
              <p className="room-muted">{room.description}</p>
              <div className="amenity-wrap">
                {room.amenities.map((item) => (
                  <span className="amenity" key={`${room.id}-${item}`}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="card-actions">
                <a
                  className="btn btn-secondary"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${room.area} ${room.nearbyCollege} room rental`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Map
                </a>
                <a className="btn btn-primary" href={`tel:${room.contactPhone.replace(/\s+/g, "")}`}>
                  Call {room.contactName}
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
