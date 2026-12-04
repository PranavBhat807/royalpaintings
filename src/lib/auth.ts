import { cookies } from "next/headers";
import { ensureDatabaseSchema, getPool } from "@/lib/db";
import type { SafeUser } from "@/types/auth";

export const SESSION_COOKIE_NAME = "artz_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  userId: number;
  exp: number;
}

function getSecretSource(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    "artz-atelier-local-dev-secret"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  return Buffer.from(bytes)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return new Uint8Array(Buffer.from(padded + "=".repeat(padLen), "base64"));
}

async function getHmacKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  // Hash with SHA-256 and a domain prefix so raw env strings are never used directly as key material
  const keyMaterial = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`artz-session-v1:${getSecretSource()}`)
  );
  return crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(userId: number): Promise<string> {
  const payload: SessionPayload = {
    userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const encoder = new TextEncoder();
  const payloadEncoded = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey();
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payloadEncoded)
  );
  const signatureEncoded = toBase64Url(new Uint8Array(signatureBuffer));
  return `${payloadEncoded}.${signatureEncoded}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) return null;

  const payloadEncoded = token.slice(0, dotIndex);
  const signatureEncoded = token.slice(dotIndex + 1);
  if (!payloadEncoded || !signatureEncoded) return null;

  try {
    const encoder = new TextEncoder();
    const key = await getHmacKey();
    const signatureBytes = fromBase64Url(signatureEncoded);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as BufferSource,
      encoder.encode(payloadEncoded)
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(fromBase64Url(payloadEncoded));
    const parsed = JSON.parse(payloadJson) as Partial<SessionPayload>;

    if (
      typeof parsed.userId !== "number" ||
      !Number.isInteger(parsed.userId) ||
      parsed.userId <= 0 ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return { userId: parsed.userId, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: number): Promise<void> {
  const token = await signSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  try {
    await ensureDatabaseSchema();
    const pool = getPool();
    const result = await pool.query<{
      id: number;
      name: string;
      email: string;
      nationality: string;
      currency_code: string | null;
      created_at: Date;
    }>(
      "SELECT id, name, email, nationality, currency_code, created_at FROM users WHERE id = $1 LIMIT 1",
      [session.userId]
    );

    const row = result.rows[0];
    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      nationality: row.nationality,
      currencyCode: row.currency_code,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
    };
  } catch (err) {
    console.error("Failed to fetch authenticated user:", err);
    return null;
  }
}
