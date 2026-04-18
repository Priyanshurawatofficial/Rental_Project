import { NextResponse } from "next/server";
import { createRoom, getRooms } from "@/lib/rooms";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = {
      search: searchParams.get("search") ?? "",
      maxRent: searchParams.get("maxRent") ?? "",
      maxDistance: searchParams.get("maxDistance") ?? "",
      roomType: searchParams.get("roomType") ?? "all",
      availability: searchParams.get("availability") ?? "all",
      sortBy: searchParams.get("sortBy") ?? "distance"
    };

    const rooms = await getRooms(filters);
    return NextResponse.json({ rooms });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Unable to fetch room listings." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const room = await createRoom(payload);
    return NextResponse.json(
      { message: "Room listing created successfully.", room },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Unable to create room listing." },
      { status: 400 }
    );
  }
}
