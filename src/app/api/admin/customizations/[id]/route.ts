import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import { isValidRequestStatus } from "@/types/customization";

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/admin/customizations/[id]">
) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const { id: rawId } = await ctx.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid customization ID." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const status =
      body && typeof body === "object" && typeof body.status === "string"
        ? body.status.trim()
        : "";

    if (!isValidRequestStatus(status)) {
      return NextResponse.json(
        { error: "Invalid status value." },
        { status: 400 }
      );
    }

    await ensureDatabaseSchema();
    const pool = getPool();
    const updated = await pool.query<{ id: number; status: string }>(
      `UPDATE painting_customizations
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, status`,
      [status, id]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json(
        { error: "Customization request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { customization: updated.rows[0] },
      { status: 200 }
    );
  } catch (err) {
    console.error("Failed to update customization status:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to update customization status."
        ),
      },
      { status: 500 }
    );
  }
}
