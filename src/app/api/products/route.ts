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
  createProduct,
  isValidCategory,
  listProducts,
} from "@/lib/productsRepo";

export const dynamic = "force-dynamic";

function handleProductsError(err: unknown, fallback: string) {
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");

    let limit: number | undefined;
    if (limitParam !== null) {
      const parsed = Number(limitParam);
      if (!Number.isInteger(parsed) || parsed < 1) {
        return NextResponse.json(
          { error: "Invalid 'limit' query parameter." },
          { status: 400 }
        );
      }
      limit = parsed;
    }

    let offset: number | undefined;
    if (offsetParam !== null) {
      const parsed = Number(offsetParam);
      if (!Number.isInteger(parsed) || parsed < 0) {
        return NextResponse.json(
          { error: "Invalid 'offset' query parameter." },
          { status: 400 }
        );
      }
      offset = parsed;
    }

    const products = await listProducts({ category, limit, offset });
    return NextResponse.json(
      { products },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleProductsError(err, "Unable to fetch products.");
  }
}

export async function POST(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  let uploadedPublicId: string | null = null;

  try {
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Request must be multipart/form-data." },
        { status: 400 }
      );
    }

    const titleRaw = formData.get("title");
    const categoryRaw = formData.get("category");
    const priceRaw = formData.get("price");
    const altRaw = formData.get("alt");
    const dimensionsRaw = formData.get("dimensions");
    const descriptionRaw = formData.get("description");
    const imageEntry = formData.get("image");

    const title = typeof titleRaw === "string" ? titleRaw.trim() : "";
    const category =
      typeof categoryRaw === "string" ? categoryRaw.trim().toLowerCase() : "";
    const price = Number(typeof priceRaw === "string" ? priceRaw.trim() : "");
    const alt =
      typeof altRaw === "string" && altRaw.trim() ? altRaw.trim() : title;
    const dimensions =
      typeof dimensionsRaw === "string" && dimensionsRaw.trim()
        ? dimensionsRaw.trim()
        : null;
    const description =
      typeof descriptionRaw === "string" && descriptionRaw.trim()
        ? descriptionRaw.trim()
        : null;

    if (!title) {
      return NextResponse.json(
        { error: "Product title is required." },
        { status: 400 }
      );
    }

    if (!isValidCategory(category)) {
      return NextResponse.json(
        {
          error: `Category must be one of: ${VALID_PRODUCT_CATEGORIES.join(", ")}.`,
        },
        { status: 400 }
      );
    }

    if (!Number.isInteger(price) || price <= 0) {
      return NextResponse.json(
        { error: "Price must be a positive whole number in INR." },
        { status: 400 }
      );
    }

    if (dimensions && dimensions.length > 120) {
      return NextResponse.json(
        { error: "Dimensions must be 120 characters or fewer." },
        { status: 400 }
      );
    }

    if (description && description.length > 2000) {
      return NextResponse.json(
        { error: "Description must be 2000 characters or fewer." },
        { status: 400 }
      );
    }

    if (!(imageEntry instanceof File)) {
      return NextResponse.json(
        { error: "Product image file is required." },
        { status: 400 }
      );
    }

    const uploaded = await uploadPaintingImage(imageEntry);
    uploadedPublicId = uploaded.publicId;

    const product = await createProduct({
      title,
      category,
      price,
      imageUrl: uploaded.secureUrl,
      imagePublicId: uploaded.publicId,
      alt,
      dimensions,
      description,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    if (uploadedPublicId) {
      await deletePaintingImage(uploadedPublicId).catch((cleanupErr) =>
        console.error("Cloudinary rollback cleanup failed:", cleanupErr)
      );
    }
    return handleProductsError(err, "Unable to create product.");
  }
}
