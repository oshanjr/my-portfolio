import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_EMAIL,
  createAdminSessionToken,
  OAUTH_STATE_COOKIE,
} from "../../../../../lib/admin-auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      `${origin}/admin?error=${encodeURIComponent(`Google login cancelled: ${oauthError}`)}`
    );
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(
      `${origin}/admin?error=${encodeURIComponent("Invalid OAuth state. Please try again.")}`
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${origin}/admin?error=${encodeURIComponent(
        "Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET."
      )}`
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/admin/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        `${origin}/admin?error=${encodeURIComponent("Failed to exchange Google auth code.")}`
      );
    }

    const tokenData = await tokenRes.json();
    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(
        `${origin}/admin?error=${encodeURIComponent("Failed to fetch Google profile.")}`
      );
    }

    const profile = await userRes.json();
    if (!profile.email_verified || profile.email !== ADMIN_EMAIL) {
      return NextResponse.redirect(
        `${origin}/admin?error=${encodeURIComponent(
          `Unauthorized: Only ${ADMIN_EMAIL} can access the admin panel.`
        )}`
      );
    }

    const sessionToken = createAdminSessionToken();
    const res = NextResponse.redirect(`${origin}/admin`);
    res.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(
      `${origin}/admin?error=${encodeURIComponent("Google authentication failed.")}`
    );
  }
}
