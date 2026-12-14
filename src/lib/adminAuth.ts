import crypto from "crypto";
import { NextResponse } from "next/server";

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function requireAdmin(request: Request): NextResponse | null {
  const configuredToken = process.env.ADMIN_TOKEN?.trim();
  if (!configuredToken) {
    return NextResponse.json(
      { error: "ADMIN_TOKEN is not configured on the server." },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization") || "";
  const xAdminToken = request.headers.get("x-admin-token") || "";

  let providedToken = "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    providedToken = authHeader.slice(7).trim();
  } else if (xAdminToken) {
    providedToken = xAdminToken.trim();
  }

  if (!providedToken) {
    return NextResponse.json(
      { error: "Unauthorized. Admin token is required." },
      { status: 401 }
    );
  }

  const expectedDigest = sha256(configuredToken);
  const providedDigest = sha256(providedToken);

  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return NextResponse.json(
      { error: "Unauthorized. Invalid admin token." },
      { status: 401 }
    );
  }

  return null;
}
