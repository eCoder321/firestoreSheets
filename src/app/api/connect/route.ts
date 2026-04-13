import { NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { sessionOptions, SessionData, ServiceAccountCredentials } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { serviceAccount, oauthToken, projectId } = body;

    const session = await getIronSession<SessionData>(await cookies(), sessionOptions);

    if (serviceAccount && serviceAccount.project_id) {
      // ARCH-4: Strip the raw JSON to only the fields we need.
      // A full Service Account JSON can be 2–3 KB. Storing only these 4 fields
      // keeps the encrypted cookie well under the 4 KB browser header limit.
      const stripped: ServiceAccountCredentials = {
        type: serviceAccount.type,
        project_id: serviceAccount.project_id,
        client_email: serviceAccount.client_email,
        private_key: serviceAccount.private_key,
      };
      session.serviceAccount = stripped;
      session.oauthToken = undefined;
      session.projectId = serviceAccount.project_id;
    } else if (oauthToken && projectId) {
      session.oauthToken = oauthToken;
      session.serviceAccount = undefined;
      session.projectId = projectId;
    } else {
      return NextResponse.json({ error: "Invalid connection payload" }, { status: 400 });
    }

    await session.save();

    return NextResponse.json({ success: true, projectId: session.projectId });
  } catch (error) {
    console.error("Connect API Error:", error);
    return NextResponse.json({ error: "Failed to connect" }, { status: 500 });
  }
}
