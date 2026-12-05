import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    [
      { id: 1, name: "Aman" },
      { id: 2, name: "Rahul" },
    ],
    { status: 200 },
  );
}
