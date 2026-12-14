import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import { getCurrencyContextForUser } from "@/lib/exchangeRate";
import { convertPrice } from "@/lib/currency";
import { getProductById } from "@/lib/productsRepo";
import type { Product } from "@/types/product";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface IncomingOrderItem {
  productId: number;
  quantity: number;
  customizationNote?: string;
}

interface VerifiedOrderItem {
  product: Product;
  quantity: number;
  customizationNote?: string;
}

export async function POST(request: Request) {
  try {
    // 1. Enforce server-side authentication from HTTP-only session cookie
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to place an order." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid order request payload." },
        { status: 400 }
      );
    }

    // 2. Validate delivery fields (never trust any client-supplied userId)
    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const pincode = typeof body.pincode === "string" ? body.pincode.trim() : "";
    const mobile = typeof body.mobile === "string" ? body.mobile.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";

    const fieldErrors: Record<string, string> = {};

    if (!fullName) {
      fieldErrors.fullName = "Please enter your full name.";
    }
    if (!address) {
      fieldErrors.address = "Please provide your complete delivery address.";
    } else if (address.length < 10) {
      fieldErrors.address = "Please include building/flat, street, and landmark.";
    }
    if (!pincode) {
      fieldErrors.pincode = "Please enter your 6-digit postal pincode.";
    } else if (!/^\d{6}$/.test(pincode)) {
      fieldErrors.pincode = "Please enter a valid 6-digit postal pincode.";
    }
    if (!mobile) {
      fieldErrors.mobile = "Please enter your mobile phone number.";
    } else if (
      !/^\+?[\d\s\-()]{6,20}$/.test(mobile) ||
      mobile.replace(/\D/g, "").length < 6
    ) {
      fieldErrors.mobile = "Please enter a valid mobile / phone number.";
    }
    if (!email) {
      fieldErrors.email = "Please enter your email ID.";
    } else if (!EMAIL_RE.test(email)) {
      fieldErrors.email = "Please enter a valid email address.";
    }

    // 3. Validate cart items & recompute prices strictly on the server
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty. Please add at least one artwork." },
        { status: 400 }
      );
    }

    const verifiedItems: VerifiedOrderItem[] = [];
    for (const raw of rawItems as IncomingOrderItem[]) {
      const productId = Number(raw?.productId);
      const quantity = Number(raw?.quantity);
      if (
        !Number.isInteger(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
      ) {
        return NextResponse.json(
          { error: "Invalid artwork or quantity in order." },
          { status: 400 }
        );
      }

      const product = await getProductById(productId);
      if (!product) {
        return NextResponse.json(
          { error: `Artwork #${productId} was not found in catalog.` },
          { status: 400 }
        );
      }

      const rawNote =
        typeof raw?.customizationNote === "string"
          ? raw.customizationNote.trim()
          : "";
      if (rawNote.length > 1000) {
        return NextResponse.json(
          {
            error: `Customization instructions for "${product.title}" must be 1000 characters or fewer.`,
          },
          { status: 400 }
        );
      }

      verifiedItems.push({
        product,
        quantity,
        ...(rawNote ? { customizationNote: rawNote } : {}),
      });
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please check your delivery details.", fieldErrors },
        { status: 400 }
      );
    }

    const totalItemsCount = verifiedItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    // Retain authoritative original total in INR
    const totalAmount = verifiedItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const currency = await getCurrencyContextForUser(user);
    const convertedTotalAmount = Number(
      convertPrice(totalAmount, currency.exchangeRate).toFixed(4)
    );

    const paymentMethod = "Cash On Delivery (COD)";
    const orderRef = `ARTZ-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    await ensureDatabaseSchema();
    const pool = getPool();

    const inserted = await pool.query<{
      id: number;
      order_ref: string;
      created_at: Date;
    }>(
      `INSERT INTO orders (
        order_ref,
        user_id,
        full_name,
        email,
        mobile,
        address,
        pincode,
        items,
        total_amount,
        original_currency,
        display_currency,
        exchange_rate,
        exchange_rate_date,
        converted_total_amount,
        total_items_count,
        payment_method
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING id, order_ref, created_at`,
      [
        orderRef,
        user.id,
        fullName,
        email,
        mobile,
        address,
        pincode,
        JSON.stringify(
          verifiedItems.map((item) => ({
            productId: item.product.id,
            title: item.product.title,
            category: item.product.category,
            unitPrice: item.product.price,
            unitPriceInr: item.product.price,
            convertedUnitPrice: Number(
              convertPrice(item.product.price, currency.exchangeRate).toFixed(4)
            ),
            displayCurrency: currency.currencyCode,
            exchangeRate: currency.exchangeRate,
            quantity: item.quantity,
            ...(item.customizationNote
              ? { customizationNote: item.customizationNote }
              : {}),
          }))
        ),
        totalAmount,
        "INR",
        currency.currencyCode,
        currency.exchangeRate,
        currency.rateDate,
        convertedTotalAmount,
        totalItemsCount,
        paymentMethod,
      ]
    );

    const saved = inserted.rows[0];

    for (const item of verifiedItems) {
      if (item.customizationNote) {
        await pool.query(
          `INSERT INTO painting_customizations (
            order_id,
            user_id,
            product_id,
            product_title,
            instructions,
            status
          ) VALUES ($1, $2, $3, $4, $5, 'Pending')`,
          [
            saved.id,
            user.id,
            item.product.id,
            item.product.title,
            item.customizationNote,
          ]
        );
      }
    }

    const orderDate = (
      saved.created_at instanceof Date
        ? saved.created_at
        : new Date(saved.created_at)
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    return NextResponse.json(
      {
        order: {
          id: saved.id,
          orderId: saved.order_ref,
          orderDate,
          items: verifiedItems,
          totalAmount,
          originalCurrency: "INR",
          displayCurrency: currency.currencyCode,
          displayCurrencySymbol: currency.currencySymbol,
          exchangeRate: currency.exchangeRate,
          exchangeRateDate: currency.rateDate,
          convertedTotalAmount,
          totalItemsCount,
          fullName,
          address,
          pincode,
          mobile,
          email,
          paymentMethod,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to place your order right now. Please try again."
        ),
      },
      { status: 500 }
    );
  }
}
