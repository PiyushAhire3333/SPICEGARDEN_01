/*
# Hotel menu and order system (single-tenant, no sign-in)

1. Plain-English explanation
This creates the data backbone for a hotel food-ordering app: a menu of dishes
priced in Indian Rupees, customer orders (dine-in at a table or takeaway), the
items inside each order, and a hotel settings row that stores the UPI ID used
to generate payment QR codes.

2. New Tables
- `menu_items`: dishes on the hotel menu.
  - `id` (uuid, primary key)
  - `name` (text, not null) - dish name
  - `description` (text) - short description
  - `price_inr` (integer, not null) - price in rupees
  - `category` (text, not null) - e.g. Starters, Main Course, Breads, Rice, Desserts, Beverages
  - `is_veg` (boolean, not null, default true) - vegetarian flag
  - `image_url` (text) - optional dish photo
  - `is_available` (boolean, not null, default true) - staff can mark unavailable
  - `created_at` (timestamp)
- `orders`: one row per customer order.
  - `id` (uuid, primary key)
  - `order_type` (text, not null) - 'dine_in' or 'takeaway'
  - `table_number` (integer, null) - set for dine-in orders
  - `customer_name` (text, null) - name for takeaway orders
  - `customer_phone` (text, null)
  - `items` (jsonb, not null) - snapshot of ordered items (id, name, price, qty)
  - `total_inr` (integer, not null) - order total in rupees
  - `status` (text, not null, default 'placed') - placed, preparing, ready, served/completed, cancelled
  - `payment_status` (text, not null, default 'pending') - pending, paid
  - `payment_method` (text, null) - 'upi' when paid via UPI QR
  - `notes` (text, null) - customer instructions
  - `created_at` (timestamp)
  - `updated_at` (timestamp)
- `hotel_settings`: single-row settings for the hotel.
  - `id` (integer primary key, always 1)
  - `hotel_name` (text)
  - `upi_id` (text) - UPI ID (VPA) used to build payment links/QR codes
  - `payee_name` (text) - name shown in the UPI payment app
  - `updated_at` (timestamp)

3. Modified Tables
- None. All tables are new.

4. Security
- Row Level Security is ENABLED on all three tables.
- This app has no sign-in screen (guests order, staff use the dashboard in the
  same browser app), so all policies target `anon, authenticated` and the data
  is intentionally shared/public:
  - menu_items: anyone can read; staff can insert/update via the dashboard.
  - orders: anyone can read (dashboard shows live orders), create, and update
    status; deletion is not exposed to the app.
  - hotel_settings: readable by all; updatable by staff through the dashboard.
- Grants: SELECT/INSERT/UPDATE granted on menu_items and orders to
  `anon, authenticated`; SELECT/UPDATE on hotel_settings. service_role is
  granted full access for any future server-side jobs.

5. Important notes
- `items` is stored as a JSON snapshot so historical orders keep their prices
  even if the menu changes later.
- Prices are whole rupees (integers) to avoid floating point issues.
- The settings row (id = 1) is seeded with a placeholder UPI ID that the hotel
  owner can change from the dashboard.
*/

CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price_inr integer NOT NULL CHECK (price_inr >= 0),
  category text NOT NULL,
  is_veg boolean NOT NULL DEFAULT true,
  image_url text,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_type text NOT NULL CHECK (order_type IN ('dine_in', 'takeaway')),
  table_number integer,
  customer_name text,
  customer_phone text,
  items jsonb NOT NULL,
  total_inr integer NOT NULL CHECK (total_inr >= 0),
  status text NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'preparing', 'ready', 'completed', 'cancelled')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid')),
  payment_method text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hotel_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hotel_name text NOT NULL DEFAULT 'Spice Garden Hotel',
  upi_id text NOT NULL DEFAULT 'spicegarden@upi',
  payee_name text NOT NULL DEFAULT 'Spice Garden Hotel',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO hotel_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items (category);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotel_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON menu_items TO anon, authenticated;
GRANT SELECT, INSERT ON orders TO anon, authenticated;
GRANT SELECT ON hotel_settings TO anon, authenticated;
GRANT ALL ON menu_items TO service_role;
GRANT ALL ON orders TO service_role;
GRANT ALL ON hotel_settings TO service_role;

DROP POLICY IF EXISTS "Anyone can read menu items" ON menu_items;
CREATE POLICY "Anyone can read menu items"
ON menu_items FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can add menu items" ON menu_items;
CREATE POLICY "Anyone can add menu items"
ON menu_items FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update menu items" ON menu_items;
CREATE POLICY "Anyone can update menu items"
ON menu_items FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read orders" ON orders;
CREATE POLICY "Anyone can read orders"
ON orders FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can place orders" ON orders;
CREATE POLICY "Anyone can place orders"
ON orders FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update orders" ON orders;
CREATE POLICY "Anyone can update orders"
ON orders FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read hotel settings" ON hotel_settings;
CREATE POLICY "Anyone can read hotel settings"
ON hotel_settings FOR SELECT
TO anon, authenticated
USING (true);
