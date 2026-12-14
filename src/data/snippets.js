import { SAFETY_DAYS } from './constants';

export const SQL_SCHEMA = `-- PostgreSQL 16 · OmborHisob core schema
CREATE TABLE products (
  id             SERIAL PRIMARY KEY,
  sku            VARCHAR(32) UNIQUE NOT NULL,
  name           TEXT NOT NULL,
  category       VARCHAR(24) NOT NULL,      -- construction | plumbing | household
  unit           VARCHAR(8)  NOT NULL,      -- bag | t | m² | pcs | m | bucket
  base_cost_uzs  NUMERIC(14,2) NOT NULL,
  import_share   NUMERIC(3,2) DEFAULT 0,    -- FX-linked share of cost
  min_stock      NUMERIC(12,2) NOT NULL,
  lead_time_days SMALLINT NOT NULL
);

CREATE TABLE stock_movements (
  id          BIGSERIAL PRIMARY KEY,
  product_id  INT REFERENCES products(id),
  qty         NUMERIC(12,2) NOT NULL,       -- + kirim / − chiqim
  source      VARCHAR(32) NOT NULL,         -- manual | telegram | po_receipt
  ref_id      VARCHAR(32),
  created_at  TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ON stock_movements (product_id, created_at DESC);

CREATE TABLE orders (
  id           VARCHAR(16) PRIMARY KEY,     -- TG-1043
  tg_chat_id   BIGINT NOT NULL,
  buyer_name   TEXT,
  status       VARCHAR(16) DEFAULT 'new',   -- new | reserved | invoice_ready | dispatched
  subtotal_uzs NUMERIC(16,2),
  vat_uzs      NUMERIC(16,2),               -- QQS 12%
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE order_lines (
  order_id   VARCHAR(16) REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id),
  qty        NUMERIC(12,2),
  price_uzs  NUMERIC(14,2),
  PRIMARY KEY (order_id, product_id)
);

-- current stock is a materialized aggregate of the ledger
CREATE MATERIALIZED VIEW stock_levels AS
  SELECT product_id, SUM(qty) AS on_hand FROM stock_movements GROUP BY product_id;`;

export const FORECAST_PY = `# app/services/forecast.py
from datetime import timedelta
from sqlalchemy import select, func
from app.models import StockMovement, Product

SAFETY_DAYS = 6

async def predict(session, product: Product, now):
    since = now - timedelta(days=14)
    out_14d = await session.scalar(
        select(func.coalesce(-func.sum(StockMovement.qty), 0))
        .where(StockMovement.product_id == product.id,
               StockMovement.qty < 0,
               StockMovement.created_at >= since))
    velocity = float(out_14d) / 14                       # units / day
    on_hand = await current_stock(session, product.id)
    days_left = on_hand / velocity if velocity else float("inf")
    target = velocity * (product.lead_time_days + SAFETY_DAYS)
    reorder = max(0, target - on_hand)
    return {
        "sku": product.sku,
        "days_to_stockout": round(days_left, 1),
        "recommended_reorder": ceil_to(reorder, product.pack_step),
        "severity": "critical" if days_left < 5 else
                    "warning" if days_left < 10 else "ok",
    }`;
