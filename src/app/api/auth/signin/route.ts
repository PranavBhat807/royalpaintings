import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { getCurrencyContextForUser } from "@/lib/exchangeRate";
import type { SafeUser } from "@/types/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const emailRaw = typeof body.email === "string" ? body.email.trim() : "";
    const email = emailRaw.toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    const fieldErrors: Record<string, string> = {};

    if (!email) {
      fieldErrors.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(email)) {
      fieldErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      fieldErrors.password = "Please enter your password.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        {
          error: "Please enter both your email and password.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    await ensureDatabaseSchema();
    const pool = getPool();

    const result = await pool.query<{
      id: number;
      name: string;
      email: string;
      password: string;
      nationality: string;
      currency_code: string | null;
      created_at: Date;
    }>(
      `SELECT id, name, email, password, nationality, currency_code, created_at
       FROM users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email]
    );

    const row = result.rows[0];
    if (!row) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, row.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user: SafeUser = {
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

    await setSessionCookie(user.id);
    const currency = await getCurrencyContextForUser(user);

    return NextResponse.json({ user, currency }, { status: 200 });
  } catch (err) {
    console.error("Sign in error:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to sign in right now. Please try again."
        ),
      },
      { status: 500 }
    );
  }
}
