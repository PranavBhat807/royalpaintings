import { getPool } from "@/lib/db";
import type { Product } from "@/types/product";

export const VALID_PRODUCT_CATEGORIES = [
  "nature",
  "landscape",
  "abstract",
  "floral",
  "modern",
] as const;

export type ProductCategory = (typeof VALID_PRODUCT_CATEGORIES)[number];

interface ProductRow {
  id: number;
  title: string;
  category: string;
  price: number;
  image_url: string;
  image_public_id: string;
  alt: string | null;
  dimensions: string | null;
  description: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ProductRecord {
  product: Product;
  imagePublicId: string;
}

export interface ListProductsParams {
  category?: string | null;
  limit?: number;
  offset?: number;
}

export interface CreateProductInput {
  title: string;
  category: ProductCategory;
  price: number;
  imageUrl: string;
  imagePublicId: string;
  alt: string;
  dimensions: string | null;
  description: string | null;
}

export interface UpdateProductInput {
  title?: string;
  category?: ProductCategory;
  price?: number;
  alt?: string;
  dimensions?: string | null;
  description?: string | null;
  imageUrl?: string;
  imagePublicId?: string;
}

function mapRowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    title: row.title,
    category: row.category as Product["category"],
    price: row.price,
    image: row.image_url,
    alt: row.alt || row.title,
    dimensions: row.dimensions ?? null,
    description: row.description ?? null,
  };
}

export function isValidCategory(value: string): value is ProductCategory {
  return (VALID_PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export async function listProducts(
  params: ListProductsParams = {}
): Promise<Product[]> {
  const pool = getPool();
  const values: unknown[] = [];
  const whereClauses: string[] = [];

  if (params.category && params.category.trim() && params.category !== "all") {
    values.push(params.category.trim().toLowerCase());
    whereClauses.push(`LOWER(category) = $${values.length}`);
  }

  let sql = `
    SELECT id, title, category, price, image_url, image_public_id, alt, dimensions, description, created_at, updated_at
    FROM products
  `;

  if (whereClauses.length > 0) {
    sql += ` WHERE ${whereClauses.join(" AND ")}`;
  }

  sql += " ORDER BY created_at DESC, id DESC";

  if (typeof params.limit === "number" && Number.isInteger(params.limit) && params.limit > 0) {
    values.push(Math.min(params.limit, 100));
    sql += ` LIMIT $${values.length}`;
  }

  if (typeof params.offset === "number" && Number.isInteger(params.offset) && params.offset >= 0) {
    values.push(params.offset);
    sql += ` OFFSET $${values.length}`;
  }

  const result = await pool.query<ProductRow>(sql, values);
  return result.rows.map(mapRowToProduct);
}

export async function getProductById(id: number): Promise<Product | null> {
  const record = await getProductRecordById(id);
  return record ? record.product : null;
}

export async function getProductRecordById(
  id: number
): Promise<ProductRecord | null> {
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT id, title, category, price, image_url, image_public_id, alt, dimensions, description, created_at, updated_at
     FROM products
     WHERE id = $1
     LIMIT 1`,
    [id]
  );

  const row = result.rows[0];
  if (!row) return null;

  return {
    product: mapRowToProduct(row),
    imagePublicId: row.image_public_id,
  };
}

export async function createProduct(
  input: CreateProductInput
): Promise<Product> {
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `INSERT INTO products (title, category, price, image_url, image_public_id, alt, dimensions, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, title, category, price, image_url, image_public_id, alt, dimensions, description, created_at, updated_at`,
    [
      input.title,
      input.category,
      input.price,
      input.imageUrl,
      input.imagePublicId,
      input.alt,
      input.dimensions,
      input.description,
    ]
  );

  return mapRowToProduct(result.rows[0]);
}

export async function updateProduct(
  id: number,
  input: UpdateProductInput
): Promise<Product | null> {
  const pool = getPool();
  const setClauses: string[] = [];
  const values: unknown[] = [];

  if (input.title !== undefined) {
    values.push(input.title);
    setClauses.push(`title = $${values.length}`);
  }
  if (input.category !== undefined) {
    values.push(input.category);
    setClauses.push(`category = $${values.length}`);
  }
  if (input.price !== undefined) {
    values.push(input.price);
    setClauses.push(`price = $${values.length}`);
  }
  if (input.alt !== undefined) {
    values.push(input.alt);
    setClauses.push(`alt = $${values.length}`);
  }
  if (input.dimensions !== undefined) {
    values.push(input.dimensions);
    setClauses.push(`dimensions = $${values.length}`);
  }
  if (input.description !== undefined) {
    values.push(input.description);
    setClauses.push(`description = $${values.length}`);
  }
  if (input.imageUrl !== undefined) {
    values.push(input.imageUrl);
    setClauses.push(`image_url = $${values.length}`);
  }
  if (input.imagePublicId !== undefined) {
    values.push(input.imagePublicId);
    setClauses.push(`image_public_id = $${values.length}`);
  }

  if (setClauses.length === 0) {
    return getProductById(id);
  }

  setClauses.push("updated_at = NOW()");
  values.push(id);

  const result = await pool.query<ProductRow>(
    `UPDATE products
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length}
     RETURNING id, title, category, price, image_url, image_public_id, alt, dimensions, description, created_at, updated_at`,
    values
  );

  const row = result.rows[0];
  return row ? mapRowToProduct(row) : null;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const pool = getPool();
  const result = await pool.query("DELETE FROM products WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}
