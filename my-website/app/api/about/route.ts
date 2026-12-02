import { NextResponse } from "next/server";
import { getAboutContent, setAboutContent } from "@/lib/actions/about";

export async function GET() {
  try {
    const content = await getAboutContent();
    return NextResponse.json(content);
  } catch {
    return NextResponse.json({ error: "Failed to load about content" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { key, value } = body;

    if (!key || value === undefined) {
      return NextResponse.json({ error: "Missing key or value" }, { status: 400 });
    }

    const { error } = await setAboutContent(key, value);
    if (error) {
      return NextResponse.json({ error }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}