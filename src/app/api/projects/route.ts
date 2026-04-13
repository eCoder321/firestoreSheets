import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const nextSession = await getServerSession(authOptions);
    const oauthToken = (nextSession as any)?.accessToken;

    if (!oauthToken) {
      return NextResponse.json({ error: "No OAuth token available" }, { status: 401 });
    }

    // Fetch Firebase projects using the Google Cloud Resource Manager / Firebase API
    const response = await fetch("https://firebase.googleapis.com/v1beta1/projects", {
      headers: {
        Authorization: `Bearer ${oauthToken}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Firebase Projects API Error:", errorText);
      return NextResponse.json({ error: "Failed to fetch Firebase projects" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ projects: data.results || [] });
  } catch (error) {
    console.error("Projects Fetch Error:", error);
    return NextResponse.json({ error: "Internal server error fetching projects" }, { status: 500 });
  }
}
