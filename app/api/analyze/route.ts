import { analyzeMeeting } from "@/lib/ai/analyzeMeeting";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { transcript?: string };
    const transcript = body.transcript ?? "";
    const result = await analyzeMeeting(transcript);

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to analyze meeting.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
