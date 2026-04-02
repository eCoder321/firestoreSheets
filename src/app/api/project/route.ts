import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";

export async function GET() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

  if (!session.projectId) {
    return NextResponse.json({ projectId: null }, { status: 401 });
  }

  return NextResponse.json(
    { projectId: session.projectId },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
