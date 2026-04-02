import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";

/**
 * Returns safe, non-sensitive metadata about the connected project
 * so the settings page can display it without exposing the full service account.
 */
export async function GET() {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

  if (!session.projectId) {
    return NextResponse.json(
      { projectId: null, clientEmail: null },
      { status: 401 }
    );
  }

  // Pull clientEmail directly from the stored service account — never return private_key.
  const clientEmail: string | undefined =
    session.serviceAccount?.client_email ?? undefined;

  return NextResponse.json(
    { projectId: session.projectId, clientEmail: clientEmail ?? null },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
