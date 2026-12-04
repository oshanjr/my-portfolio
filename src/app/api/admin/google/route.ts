import { NextResponse } from "next/server";
import { createOAuthState, OAUTH_STATE_COOKIE } from "../../../../lib/admin-auth";

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const origin = new URL(req.url).origin;

  if (!clientId) {
    return NextResponse.redirect(
      `${origin}/admin?error=${encodeURIComponent(
        "Missing GOOGLE_CLIENT_ID in environment variables."
      )}`
    );
  }

  const state = createOAuthState();
  const redirectUri = `${origin}/api/admin/google/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  const res = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return res;
}
