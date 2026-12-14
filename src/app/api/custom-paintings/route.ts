import { NextResponse } from "next/server";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";
import {
  ensureDatabaseSchema,
  getPool,
  getSafeDatabaseErrorMessage,
} from "@/lib/db";
import {
  CloudinaryValidationError,
  deletePaintingImage,
  uploadPaintingImage,
} from "@/lib/cloudinary";
import { CUSTOM_PAINTING_STYLES } from "@/types/customization";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let uploadedPublicId: string | null = null;

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to submit a custom painting request." },
        { status: 401 }
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Request must be multipart/form-data." },
        { status: 400 }
      );
    }

    const customerName =
      typeof formData.get("customerName") === "string"
        ? (formData.get("customerName") as string).trim()
        : "";
    const customerEmail =
      typeof formData.get("customerEmail") === "string"
        ? (formData.get("customerEmail") as string).trim()
        : "";
    const title =
      typeof formData.get("title") === "string"
        ? (formData.get("title") as string).trim()
        : "";
    const description =
      typeof formData.get("description") === "string"
        ? (formData.get("description") as string).trim()
        : "";
    const dimensions =
      typeof formData.get("dimensions") === "string"
        ? (formData.get("dimensions") as string).trim()
        : "";
    const style =
      typeof formData.get("style") === "string"
        ? (formData.get("style") as string).trim()
        : "";
    const mediumRaw =
      typeof formData.get("medium") === "string"
        ? (formData.get("medium") as string).trim()
        : "";
    const budgetRaw =
      typeof formData.get("budget") === "string"
        ? (formData.get("budget") as string).trim()
        : "";
    const imageEntry = formData.get("referenceImage");

    const fieldErrors: Record<string, string> = {};

    if (!customerName) {
      fieldErrors.customerName = "Please enter your name.";
    } else if (customerName.length > 150) {
      fieldErrors.customerName = "Name must be 150 characters or fewer.";
    }

    if (!customerEmail) {
      fieldErrors.customerEmail = "Please enter your email address.";
    } else if (!EMAIL_RE.test(customerEmail)) {
      fieldErrors.customerEmail = "Please enter a valid email address.";
    }

    if (!title) {
      fieldErrors.title = "Please enter a painting title or concept.";
    } else if (title.length > 200) {
      fieldErrors.title = "Title must be 200 characters or fewer.";
    }

    if (!description) {
      fieldErrors.description = "Please describe your desired painting.";
    } else if (description.length < 15) {
      fieldErrors.description =
        "Please provide at least 15 characters describing your vision.";
    } else if (description.length > 3000) {
      fieldErrors.description = "Description must be 3000 characters or fewer.";
    }

    if (!dimensions) {
      fieldErrors.dimensions = "Please specify your preferred dimensions.";
    } else if (dimensions.length > 120) {
      fieldErrors.dimensions = "Dimensions must be 120 characters or fewer.";
    }

    if (!(CUSTOM_PAINTING_STYLES as readonly string[]).includes(style)) {
      fieldErrors.style = "Please select a valid painting style.";
    }

    if (mediumRaw.length > 120) {
      fieldErrors.medium = "Medium must be 120 characters or fewer.";
    }

    if (budgetRaw.length > 80) {
      fieldErrors.budget = "Budget must be 80 characters or fewer.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please correct the highlighted fields.", fieldErrors },
        { status: 400 }
      );
    }

    let referenceImageUrl: string | null = null;
    let referenceImagePublicId: string | null = null;

    if (imageEntry instanceof File && imageEntry.size > 0) {
      const uploaded = await uploadPaintingImage(imageEntry, "custom-paintings");
      uploadedPublicId = uploaded.publicId;
      referenceImageUrl = uploaded.secureUrl;
      referenceImagePublicId = uploaded.publicId;
    }

    await ensureDatabaseSchema();
    const pool = getPool();

    const requestRef = `CUST-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const inserted = await pool.query<{
      id: number;
      request_ref: string;
      status: string;
      created_at: Date;
    }>(
      `INSERT INTO custom_painting_requests (
        request_ref,
        user_id,
        customer_name,
        customer_email,
        title,
        description,
        dimensions,
        style,
        medium,
        budget,
        reference_image_url,
        reference_image_public_id,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'Pending')
      RETURNING id, request_ref, status, created_at`,
      [
        requestRef,
        user.id,
        customerName,
        customerEmail,
        title,
        description,
        dimensions,
        style,
        mediumRaw || null,
        budgetRaw || null,
        referenceImageUrl,
        referenceImagePublicId,
      ]
    );

    const row = inserted.rows[0];
    return NextResponse.json(
      {
        request: {
          id: row.id,
          requestRef: row.request_ref,
          title,
          style,
          dimensions,
          status: row.status,
          referenceImageUrl,
          createdAt:
            row.created_at instanceof Date
              ? row.created_at.toISOString()
              : String(row.created_at),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (uploadedPublicId) {
      await deletePaintingImage(uploadedPublicId).catch((cleanupErr) =>
        console.error("Cloudinary custom-painting rollback cleanup failed:", cleanupErr)
      );
    }

    if (err instanceof CloudinaryValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }

    console.error("Custom painting submission error:", err);
    return NextResponse.json(
      {
        error: getSafeDatabaseErrorMessage(
          err,
          "Unable to submit your custom painting request right now."
        ),
      },
      { status: 500 }
    );
  }
}
