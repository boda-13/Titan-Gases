CREATE TABLE IF NOT EXISTS site_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1,
  brand_name TEXT NOT NULL DEFAULT 'TITAN GASES',
  brand_tagline TEXT NOT NULL DEFAULT 'Industrial Gas Filling',
  phone TEXT NOT NULL DEFAULT '0100 000 0000',
  phone_link TEXT NOT NULL DEFAULT '+201000000000',
  whatsapp TEXT NOT NULL DEFAULT '201000000000',
  email TEXT NOT NULL DEFAULT 'info@titangases.com',
  working_hours TEXT NOT NULL DEFAULT 'السبت – الخميس: 8ص – 8م',
  branch1_name TEXT NOT NULL DEFAULT 'الفرع الأول',
  branch1_address TEXT NOT NULL DEFAULT 'القاهرة، مصر',
  branch2_name TEXT NOT NULL DEFAULT 'الفرع الثاني',
  branch2_address TEXT NOT NULL DEFAULT '6 أكتوبر، مصر',
  hero_badge TEXT,
  hero_title TEXT,
  hero_description TEXT,
  cta_title TEXT,
  cta_description TEXT,
  accent_color TEXT DEFAULT '#D4A056',
  primary_color TEXT DEFAULT '#0B1420',
  surface_color TEXT DEFAULT '#0B1420',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gases (
  code TEXT PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  symbol TEXT NOT NULL,
  avg_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  price_per_kg NUMERIC(12,2) NOT NULL DEFAULT 0,
  color TEXT NOT NULL DEFAULT '#D6A85F'
);

CREATE TABLE IF NOT EXISTS tanks (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  gas_code TEXT REFERENCES gases(code),
  capacity NUMERIC(12,2) NOT NULL,
  quantity NUMERIC(12,2) NOT NULL,
  min_level NUMERIC(12,2) NOT NULL,
  location TEXT
);

CREATE TABLE IF NOT EXISTS cylinders (
  id SERIAL PRIMARY KEY,
  gas_code TEXT REFERENCES gases(code),
  size_kg NUMERIC(12,2) NOT NULL,
  full_count INTEGER NOT NULL DEFAULT 0,
  empty_count INTEGER NOT NULL DEFAULT 0,
  customer_count INTEGER NOT NULL DEFAULT 0,
  maintenance_count INTEGER NOT NULL DEFAULT 0,
  damaged_count INTEGER NOT NULL DEFAULT 0,
  ownership TEXT NOT NULL DEFAULT 'factory'
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  type TEXT DEFAULT 'company',
  credit_limit NUMERIC(12,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  gases JSONB NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  number TEXT UNIQUE,
  customer_id INTEGER REFERENCES customers(id),
  gas_code TEXT REFERENCES gases(code),
  tank_id INTEGER REFERENCES tanks(id),
  kg NUMERIC(12,2) NOT NULL,
  price_per_kg NUMERIC(12,2) NOT NULL,
  discount NUMERIC(12,2) DEFAULT 0,
  total NUMERIC(12,2) NOT NULL,
  paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  cogs NUMERIC(12,2) DEFAULT 0,
  sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'approved',
  type TEXT DEFAULT 'bulk'
);

CREATE TABLE IF NOT EXISTS purchases (
  id SERIAL PRIMARY KEY,
  number TEXT UNIQUE,
  supplier_id INTEGER REFERENCES suppliers(id),
  gas_code TEXT REFERENCES gases(code),
  tank_id INTEGER REFERENCES tanks(id),
  kg NUMERIC(12,2) NOT NULL,
  cost_per_kg NUMERIC(12,2) NOT NULL,
  transport NUMERIC(12,2) DEFAULT 0,
  total NUMERIC(12,2) NOT NULL,
  paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'approved'
);

CREATE TABLE IF NOT EXISTS filling_jobs (
  id SERIAL PRIMARY KEY,
  number TEXT UNIQUE,
  customer_id INTEGER REFERENCES customers(id),
  gas_code TEXT REFERENCES gases(code),
  kg NUMERIC(12,2) NOT NULL,
  cylinder_size NUMERIC(12,2),
  cylinder_ownership TEXT DEFAULT 'customer',
  price_per_kg NUMERIC(12,2) NOT NULL,
  total NUMERIC(12,2) NOT NULL,
  paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  job_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  note TEXT,
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  branch TEXT,
  gas TEXT,
  quantity NUMERIC(12,2),
  own_cylinder BOOLEAN DEFAULT FALSE,
  service TEXT,
  location TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id SMALLINT PRIMARY KEY DEFAULT 1,
  username TEXT NOT NULL DEFAULT 'admin',
  password_hash TEXT NOT NULL
);

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
