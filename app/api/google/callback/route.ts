import { NextRequest, NextResponse } from "next/server";
import { saveGoogleTokens } from "@/modules/slides-generator/services/google-slides";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  const returnTo =
    request.nextUrl.searchParams.get("state") ?? "/modules/slides-generator";

  if (error) {
    return NextResponse.redirect(
      new URL(`${returnTo}?google_error=${error}`, request.url),
    );
  }

  if (!code) {
    return NextResponse.json({ error: "Missing authorization code" }, { status: 400 });
  }

  try {
    await saveGoogleTokens(code);
    return NextResponse.redirect(
      new URL(`${returnTo}?google_connected=1`, request.url),
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save Google tokens";
    return NextResponse.redirect(
      new URL(
        `${returnTo}?google_error=${encodeURIComponent(message)}`,
        request.url,
      ),
    );
  }
}
