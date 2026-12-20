import { NextResponse } from "next/server";
import { createItem, getItems } from "@/lib/items";

export async function GET() {
  return NextResponse.json(getItems());
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";
    const price = Number(body?.price);

    if (!name || Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: "Valid 'name' and non-negative 'price' are required." },
        { status: 400 }
      );
    }

    const item = createItem({ name, description, price });
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
}
