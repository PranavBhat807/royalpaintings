import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import {
  CloudinaryValidationError,
  deletePaintingImage,
  uploadPaintingImage,
} from "@/lib/cloudinary";
import { getSafeDatabaseErrorMessage } from "@/lib/db";
import {
  VALID_PRODUCT_CATEGORIES,
  deleteProduct,
  getProductById,
  getProductRecordById,
  isValidCategory,
  updateProduct,
} from "@/lib/productsRepo";

export const dynamic = "force-dynamic";

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function handleProductError(err: unknown, fallback: string) {
  if (err instanceof CloudinaryValidationError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "42P01"
  ) {
    return NextResponse.json(
      {
        error:
          "Products table does not exist yet. Run migrations/001_create_products.sql first.",
      },
      { status: 500 }
    );
  }

  console.error(fallback, err);
  return NextResponse.json(
    { error: getSafeDatabaseErrorMessage(err, fallback) },
    { status: 500 }
  );
}

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/products/[id]">
) {
  try {
    const { id: rawId } = await ctx.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { product },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleProductError(err, "Unable to fetch product.");
  }
}

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/products/[id]">
) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  let newUploadedPublicId: string | null = null;

  try {
    const { id: rawId } = await ctx.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const existing = await getProductRecordById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const contentType = (request.headers.get("content-type") || "").toLowerCase();

    let titleRaw: unknown;
    let categoryRaw: unknown;
    let priceRaw: unknown;
    let altRaw: unknown;
    let dimensionsRaw: unknown;
    let descriptionRaw: unknown;
    let imageFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData().catch(() => null);
      if (!formData) {
        return NextResponse.json(
          { error: "Invalid multipart/form-data payload." },
          { status: 400 }
        );
      }
      titleRaw = formData.get("title");
      categoryRaw = formData.get("category");
      priceRaw = formData.get("price");
      altRaw = formData.get("alt");
      dimensionsRaw = formData.get("dimensions");
      descriptionRaw = formData.get("description");
      const entry = formData.get("image");
      if (entry instanceof File && entry.size > 0) {
        imageFile = entry;
      }
    } else {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return NextResponse.json(
          { error: "Invalid request payload." },
          { status: 400 }
        );
      }
      const record = body as Record<string, unknown>;
      titleRaw = record.title;
      categoryRaw = record.category;
      priceRaw = record.price;
      altRaw = record.alt;
      dimensionsRaw = record.dimensions;
      descriptionRaw = record.description;
    }

    const updates: Parameters<typeof updateProduct>[1] = {};

    if (typeof titleRaw === "string") {
      const trimmed = titleRaw.trim();
      if (!trimmed) {
        return NextResponse.json(
          { error: "Product title cannot be empty." },
          { status: 400 }
        );
      }
      updates.title = trimmed;
    }

    if (typeof categoryRaw === "string") {
      const normalized = categoryRaw.trim().toLowerCase();
      if (!isValidCategory(normalized)) {
        return NextResponse.json(
          {
            error: `Category must be one of: ${VALID_PRODUCT_CATEGORIES.join(", ")}.`,
          },
          { status: 400 }
        );
      }
      updates.category = normalized;
    }

    if (priceRaw !== undefined && priceRaw !== null && priceRaw !== "") {
      const parsedPrice = Number(
        typeof priceRaw === "string" ? priceRaw.trim() : priceRaw
      );
      if (!Number.isInteger(parsedPrice) || parsedPrice <= 0) {
        return NextResponse.json(
          { error: "Price must be a positive whole number in INR." },
          { status: 400 }
        );
      }
      updates.price = parsedPrice;
    }

    if (typeof altRaw === "string") {
      updates.alt = altRaw.trim() || updates.title || existing.product.title;
    }

    if (typeof dimensionsRaw === "string") {
      const trimmedDim = dimensionsRaw.trim();
      if (trimmedDim.length > 120) {
        return NextResponse.json(
          { error: "Dimensions must be 120 characters or fewer." },
          { status: 400 }
        );
      }
      updates.dimensions = trimmedDim || null;
    }

    if (typeof descriptionRaw === "string") {
      const trimmedDesc = descriptionRaw.trim();
      if (trimmedDesc.length > 2000) {
        return NextResponse.json(
          { error: "Description must be 2000 characters or fewer." },
          { status: 400 }
        );
      }
      updates.description = trimmedDesc || null;
    }

    if (imageFile) {
      const uploaded = await uploadPaintingImage(imageFile);
      newUploadedPublicId = uploaded.publicId;
      updates.imageUrl = uploaded.secureUrl;
      updates.imagePublicId = uploaded.publicId;
    }

    const updated = await updateProduct(id, updates);
    if (!updated) {
      if (newUploadedPublicId) {
        await deletePaintingImage(newUploadedPublicId).catch(() => {});
      }
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (
      newUploadedPublicId &&
      existing.imagePublicId &&
      existing.imagePublicId !== newUploadedPublicId
    ) {
      await deletePaintingImage(existing.imagePublicId).catch((err) =>
        console.error("Failed to delete old Cloudinary asset:", err)
      );
    }

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (err) {
    if (newUploadedPublicId) {
      await deletePaintingImage(newUploadedPublicId).catch((cleanupErr) =>
        console.error("Cloudinary rollback cleanup failed:", cleanupErr)
      );
    }
    return handleProductError(err, "Unable to update product.");
  }
}

export async function DELETE(
  request: NextRequest,
  ctx: RouteContext<"/api/products/[id]">
) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const { id: rawId } = await ctx.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const existing = await getProductRecordById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const deleted = await deleteProduct(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (existing.imagePublicId) {
      await deletePaintingImage(existing.imagePublicId);
    }

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (err) {
    return handleProductError(err, "Unable to delete product.");
  }
}
