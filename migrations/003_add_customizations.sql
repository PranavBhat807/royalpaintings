-- 003_add_customizations.sql
-- Idempotent migration for existing painting customizations and custom painting requests.

CREATE TABLE IF NOT EXISTS painting_customizations (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL,
  product_title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_painting_customizations_order_id
  ON painting_customizations (order_id);

CREATE INDEX IF NOT EXISTS idx_painting_customizations_user_id
  ON painting_customizations (user_id);

CREATE TABLE IF NOT EXISTS custom_painting_requests (
  id SERIAL PRIMARY KEY,
  request_ref VARCHAR(32) NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  dimensions VARCHAR(120) NOT NULL,
  style VARCHAR(80) NOT NULL,
  medium VARCHAR(120),
  budget VARCHAR(80),
  reference_image_url TEXT,
  reference_image_public_id TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_painting_requests_user_id
  ON custom_painting_requests (user_id);

CREATE INDEX IF NOT EXISTS idx_custom_painting_requests_created_at_desc
  ON custom_painting_requests (created_at DESC);
