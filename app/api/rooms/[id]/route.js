import { NextResponse } from "next/server";
import { deleteRoom, getRoomById, updateRoom } from "@/lib/rooms";

export async function GET(_request, { params }) {
  try {
    const room = await getRoomById(params.id);
    if (!room) {
      return NextResponse.json({ message: "Room not found." }, { status: 404 });
    }
    return NextResponse.json({ room });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Unable to fetch room." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const payload = await request.json();
    const room = await updateRoom(params.id, payload);

    if (!room) {
      return NextResponse.json({ message: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Room updated.", room });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Unable to update room." },
      { status: 400 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const removed = await deleteRoom(params.id);
    if (!removed) {
      return NextResponse.json({ message: "Room not found." }, { status: 404 });
    }
    return NextResponse.json({ message: "Room deleted successfully." });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Unable to delete room." },
      { status: 500 }
    );
  }
}
