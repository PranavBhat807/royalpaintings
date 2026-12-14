This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Product Catalog Database Migration (One-Time Setup)

The `products` table is created via a one-time idempotent SQL migration ([migrations/001_create_products.sql](migrations/001_create_products.sql)) and is **not** executed per request.

Run it once against your Neon PostgreSQL database using `psql`:

```bash
psql "$DATABASE_URL" -f migrations/001_create_products.sql
```

Or paste the contents of `migrations/001_create_products.sql` into the **Neon SQL Editor** and run it once.

### Required Environment Variables for Product Admin & Cloudinary

Copy `.env.example` into `.env.local` (or configure in your hosting dashboard):

- `DATABASE_URL` — Neon PostgreSQL connection string
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary account credentials
- `ADMIN_TOKEN` — Secret bearer token used by `/admin` and protected `/api/products` write endpoints (`POST`, `PUT`, `DELETE`)

If you already ran `001_create_products.sql` earlier, run the additive migration to add `dimensions` and `description`:

```bash
psql "$DATABASE_URL" -f migrations/002_add_product_dimensions_description.sql
```
