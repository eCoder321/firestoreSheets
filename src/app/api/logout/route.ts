import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { sessionOptions } from "@/lib/session";
import { cookies } from "next/headers";

export async function POST() {
  const session = await getIronSession(await cookies(), sessionOptions);
  session.destroy();

  // Return Cache-Control: no-store so the browser never caches this response.
  // The client uses window.location.href for navigation (hard reload), which
  // clears the Next.js App Router in-memory cache automatically.
  return NextResponse.json(
    { success: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
