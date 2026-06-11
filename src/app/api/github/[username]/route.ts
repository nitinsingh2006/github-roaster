import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubData } from "@/lib/github";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const data = await fetchGitHubData(username);
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "USER_NOT_FOUND") {
        return NextResponse.json(
          { error: "Yeh username toh exist nahi karta!" },
          { status: 404 }
        );
      }
      if (error.message === "RATE_LIMITED") {
        return NextResponse.json(
          { error: "GitHub ne pagal kar diya. Thoda ruko aur try karo." },
          { status: 429 }
        );
      }
    }
    return NextResponse.json(
      { error: "Kuch gadbad ho gayi. Dobara try karo." },
      { status: 500 }
    );
  }
}
