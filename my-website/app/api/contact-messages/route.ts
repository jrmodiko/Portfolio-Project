import { NextResponse } from "next/server";
import { getContactMessages } from "@/lib/actions/contact";

export async function GET() {
  try {
    const messages = await getContactMessages();
    return NextResponse.json(messages);
  } catch {
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }
}