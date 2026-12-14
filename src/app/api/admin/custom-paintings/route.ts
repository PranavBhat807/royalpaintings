import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import type {
  AdminCustomPaintingRequest,
  RequestStatus,
} from "@/types/customization";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    await ensureDatabaseSchema();
    const pool = getPool();

    const result = await pool.query<{
      id: number;
      request_ref: string;
      user_id: number;
      account_name: string;
      account_email: string;
      customer_name: string;
      customer_email: string;
      title: string;
      description: string;
      dimensions: string;
      style: string;
      medium: string | null;
      budget: string | null;
      reference_image_url: string | null;
      status: RequestStatus;
      created_at: Date;
    }>(
      `SELECT
        r.id,
        r.request_ref,
        r.user_id,
        u.name AS account_name,
        u.email AS account_email,
        r.customer_name,
        r.customer_email,
        r.title,
        r.description,
        r.dimensions,
        r.style,
        r.medium,
        r.budget,
        r.reference_image_url,
        r.status,
        r.created_at
      FROM custom_painting_requests r
      INNER JOIN users u ON u.id = r.user_id
      ORDER BY r.created_at DESC, r.id DESC
      LIMIT 100`
    );

    const requests: AdminCustomPaintingRequest[] = result.rows.map((row) => ({
      id: row.id,
      requestRef: row.request_ref,
      userId: row.user_id,
      accountName: row.account_name,
      accountEmail: row.account_email,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      title: row.title,
      description: row.description,
      dimensions: row.dimensions,
      style: row.style,
      medium: row.medium,
      budget: row.budget,
      referenceImageUrl: row.reference_image_url,
      status: row.status,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
    }));

    return NextResponse.json(
      { requests },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to fetch custom painting requests:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to load custom painting requests right now."
        ),
      },
      { status: 500 }
    );
  }
}
