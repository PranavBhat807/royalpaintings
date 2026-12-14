import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import type {
  AdminOrder,
  AdminOrderItem,
  AdminPaintingCustomization,
  RequestStatus,
} from "@/types/customization";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    await ensureDatabaseSchema();
    const pool = getPool();

    const ordersResult = await pool.query<{
      id: number;
      order_ref: string;
      user_id: number;
      user_name: string;
      user_email: string;
      full_name: string;
      email: string;
      mobile: string;
      address: string;
      pincode: string;
      items: AdminOrderItem[];
      total_amount: number;
      display_currency: string;
      converted_total_amount: number | null;
      exchange_rate: number;
      payment_method: string;
      created_at: Date;
    }>(
      `SELECT
        o.id,
        o.order_ref,
        o.user_id,
        u.name AS user_name,
        u.email AS user_email,
        o.full_name,
        o.email,
        o.mobile,
        o.address,
        o.pincode,
        o.items,
        o.total_amount,
        o.display_currency,
        o.converted_total_amount,
        o.exchange_rate,
        o.payment_method,
        o.created_at
      FROM orders o
      INNER JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC, o.id DESC
      LIMIT 100`
    );

    const customizationsResult = await pool.query<{
      id: number;
      order_id: number;
      user_id: number;
      product_id: number;
      product_title: string;
      instructions: string;
      status: RequestStatus;
      created_at: Date;
    }>(
      `SELECT id, order_id, user_id, product_id, product_title, instructions, status, created_at
       FROM painting_customizations
       ORDER BY created_at ASC, id ASC`
    );

    const custByOrder = new Map<number, AdminPaintingCustomization[]>();
    for (const c of customizationsResult.rows) {
      const list = custByOrder.get(c.order_id) ?? [];
      list.push({
        id: c.id,
        orderId: c.order_id,
        userId: c.user_id,
        productId: c.product_id,
        productTitle: c.product_title,
        instructions: c.instructions,
        status: c.status,
        createdAt:
          c.created_at instanceof Date
            ? c.created_at.toISOString()
            : String(c.created_at),
      });
      custByOrder.set(c.order_id, list);
    }

    const orders: AdminOrder[] = ordersResult.rows.map((row) => ({
      id: row.id,
      orderRef: row.order_ref,
      userId: row.user_id,
      userName: row.user_name,
      userEmail: row.user_email,
      fullName: row.full_name,
      email: row.email,
      mobile: row.mobile,
      address: row.address,
      pincode: row.pincode,
      items: Array.isArray(row.items) ? row.items : [],
      totalAmountInr: row.total_amount,
      displayCurrency: row.display_currency || "INR",
      convertedTotalAmount: row.converted_total_amount,
      exchangeRate: row.exchange_rate ?? 1,
      paymentMethod: row.payment_method,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      customizations: custByOrder.get(row.id) ?? [],
    }));

    return NextResponse.json(
      { orders },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to fetch admin orders:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to load orders right now."
        ),
      },
      { status: 500 }
    );
  }
}
