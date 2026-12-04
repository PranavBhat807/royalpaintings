import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { getCurrencyContextForUser } from "@/lib/exchangeRate";
import {
  findNationalityOption,
  loadNationalityCurrencyList,
} from "@/lib/nationalityCurrency";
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

    const { items: nationalityOptions, error: csvError } =
      await loadNationalityCurrencyList();
    if (csvError || nationalityOptions.length === 0) {
      return NextResponse.json(
        {
          error:
            csvError ||
            "Nationality configuration is unavailable. Please try again later.",
        },
        { status: 503 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const emailRaw = typeof body.email === "string" ? body.email.trim() : "";
    const email = emailRaw.toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const nationalityInput =
      typeof body.nationality === "string" ? body.nationality.trim() : "";
    const currencyCodeInput =
      typeof body.currencyCode === "string"
        ? body.currencyCode.trim().toUpperCase()
        : "";

    const fieldErrors: Record<string, string> = {};

    if (!name) {
      fieldErrors.name = "Please enter your full name.";
    } else if (name.length < 2) {
      fieldErrors.name = "Name must be at least 2 characters.";
    } else if (name.length > 150) {
      fieldErrors.name = "Name must be 150 characters or fewer.";
    }

    if (!email) {
      fieldErrors.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(email)) {
      fieldErrors.email = "Please enter a valid email address.";
    } else if (email.length > 255) {
      fieldErrors.email = "Email address is too long.";
    }

    if (!password) {
      fieldErrors.password = "Please create a password.";
    } else if (password.length < 6) {
      fieldErrors.password = "Password must be at least 6 characters long.";
    } else if (password.length > 128) {
      fieldErrors.password = "Password must be 128 characters or fewer.";
    }

    const matchedOption = findNationalityOption(
      nationalityOptions,
      nationalityInput
    );

    if (!nationalityInput) {
      fieldErrors.nationality = "Please select your nationality.";
    } else if (!matchedOption) {
      fieldErrors.nationality =
        "Please select a valid nationality from the dropdown list.";
    } else if (
      !currencyCodeInput ||
      currencyCodeInput !== matchedOption.currencyCode
    ) {
      fieldErrors.nationality =
        "Currency code does not match the selected nationality.";
    }

    if (Object.keys(fieldErrors).length > 0 || !matchedOption) {
      return NextResponse.json(
        {
          error: "Please correct the highlighted fields.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    await ensureDatabaseSchema();
    const pool = getPool();

    const existing = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          error: "An account with this email is already registered.",
          fieldErrors: {
            email: "This email is already registered. Please sign in instead.",
          },
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const inserted = await pool.query<{
      id: number;
      name: string;
      email: string;
      nationality: string;
      currency_code: string | null;
      created_at: Date;
    }>(
      `INSERT INTO users (name, email, password, nationality, currency_code)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, nationality, currency_code, created_at`,
      [
        name,
        email,
        hashedPassword,
        matchedOption.nationality,
        matchedOption.currencyCode,
      ]
    );

    const row = inserted.rows[0];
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

    return NextResponse.json({ user, currency }, { status: 201 });
  } catch (err: unknown) {
    // PostgreSQL unique_violation code
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "23505"
    ) {
      return NextResponse.json(
        {
          error: "An account with this email is already registered.",
          fieldErrors: {
            email: "This email is already registered. Please sign in instead.",
          },
        },
        { status: 409 }
      );
    }

    console.error("Sign up error:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to create your account right now. Please try again."
        ),
      },
      { status: 500 }
    );
  }
}
