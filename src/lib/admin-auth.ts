import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "admin_session";
export const OAUTH_STATE_COOKIE = "google_oauth_state";
export const ADMIN_EMAIL = "oshanjayasri@gmail.com";

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SECRET ||
    process.env.GOOGLE_CLIENT_SECRET ||
    process.env.DATABASE_URL ||
    "fallback-dev-secret"
  );
}

function signToken(payload: string): string {
  const hmac = crypto.createHmac("sha256", getSigningSecret());
  hmac.update(payload);
  return `${payload}.${hmac.digest("hex")}`;
}

function verifyToken(token: string): boolean {
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = token.slice(0, lastDot);
  const expected = signToken(payload);
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

export function createAdminSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ email: ADMIN_EMAIL, iat: Date.now() })
  ).toString("base64url");
  return signToken(payload);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyToken(token);
}

export function createOAuthState(): string {
  return crypto.randomBytes(24).toString("hex");
}
