import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { serviceAccount } = body;

    if (!serviceAccount || !serviceAccount.project_id) {
      return NextResponse.json({ error: "Invalid Service Account JSON" }, { status: 400 });
    }

    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
    session.serviceAccount = serviceAccount;
    session.projectId = serviceAccount.project_id;
    await session.save();

    return NextResponse.json({ success: true, projectId: serviceAccount.project_id });
  } catch (error) {
    console.error("Connect API Error:", error);
    return NextResponse.json({ error: "Failed to connect" }, { status: 500 });
  }
}
