import { NextRequest, NextResponse } from "next/server";
import { getGoogleAuthUrl } from "@/modules/slides-generator/services/google-slides";

export async function GET(request: NextRequest) {
  try {
    const returnTo =
      request.nextUrl.searchParams.get("returnTo") ??
      "/modules/slides-generator";
    const url = await getGoogleAuthUrl(returnTo);
    return NextResponse.redirect(url);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Google OAuth is not configured";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
