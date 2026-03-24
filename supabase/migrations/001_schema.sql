-- Run in Supabase SQL Editor

-- 1. Categories
CREATE TABLE work_categories (
  id         SERIAL PRIMARY KEY,
  code       VARCHAR(20) UNIQUE NOT NULL,
  name_ko    VARCHAR(100) NOT NULL,
  name_en    VARCHAR(100),
  sort_order INT DEFAULT 0,
  is_active  BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enum
CREATE TYPE verify_status AS ENUM ('raw', 'reviewed', 'published', 'rejected');

-- 3. Unit prices
CREATE TABLE unit_prices (
  id               SERIAL PRIMARY KEY,
  category_id      INT REFERENCES work_categories(id),
  item_code        VARCHAR(50) UNIQUE NOT NULL,
  item_name        VARCHAR(200) NOT NULL,
  unit             VARCHAR(20) NOT NULL,
  labor_cost       NUMERIC(12,0) DEFAULT 0,
  material_cost    NUMERIC(12,0) DEFAULT 0,
  expense_cost     NUMERIC(12,0) DEFAULT 0,
  total_cost       NUMERIC(12,0) GENERATED ALWAYS AS (labor_cost + material_cost + expense_cost) STORED,
  standard_year    INT NOT NULL,
  source_name      VARCHAR(200) NOT NULL,
  source_reference VARCHAR(500),
  collected_at     DATE NOT NULL,
  verified_status  verify_status DEFAULT 'raw',
  verified_by      VARCHAR(100),
  verified_at      TIMESTAMPTZ,
  confidence_note  TEXT,
  disclaimer       TEXT DEFAULT '본 단가는 참고용이며 실제 공사비와 차이가 있을 수 있습니다.',
  notes            TEXT,
  is_visible       BOOLEAN DEFAULT FALSE,
  outlier_flag     BOOLEAN DEFAULT FALSE,
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_unit_prices_category ON unit_prices(category_id);
CREATE INDEX idx_unit_prices_year ON unit_prices(standard_year);
CREATE INDEX idx_unit_prices_visible ON unit_prices(is_visible);

-- 4. Templates
CREATE TABLE templates (
  id             SERIAL PRIMARY KEY,
  title          VARCHAR(200) NOT NULL,
  category_id    INT REFERENCES work_categories(id),
  file_path      VARCHAR(500) NOT NULL,
  file_type      VARCHAR(10) NOT NULL CHECK (file_type IN ('xlsx', 'pdf')),
  description    TEXT,
  download_count INT DEFAULT 0,
  is_visible     BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Blog posts
CREATE TABLE blog_posts (
  id           SERIAL PRIMARY KEY,
  slug         VARCHAR(300) UNIQUE NOT NULL,
  title        VARCHAR(500) NOT NULL,
  summary      TEXT,
  content      TEXT NOT NULL,
  category     VARCHAR(100),
  tags         TEXT[],
  ai_generated BOOLEAN DEFAULT FALSE,
  reviewed_by  VARCHAR(100),
  published    BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Import logs
CREATE TABLE import_logs (
  id           SERIAL PRIMARY KEY,
  filename     VARCHAR(300),
  total_rows   INT,
  imported     INT,
  skipped      INT,
  errors       JSONB,
  imported_by  VARCHAR(100),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 7. RLS
ALTER TABLE unit_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published prices" ON unit_prices FOR SELECT USING (is_visible = TRUE);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published posts" ON blog_posts FOR SELECT USING (published = TRUE);

ALTER TABLE work_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active categories" ON work_categories FOR SELECT USING (is_active = TRUE);

ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible templates" ON templates FOR SELECT USING (is_visible = TRUE);

ALTER TABLE import_logs ENABLE ROW LEVEL SECURITY;

-- 8. Helper function
CREATE OR REPLACE FUNCTION increment_download_count(template_id INT)
RETURNS void AS $$
  UPDATE templates SET download_count = download_count + 1 WHERE id = template_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- 9. Seed categories
INSERT INTO work_categories (code, name_ko, sort_order) VALUES
('RC',     '철근콘크리트공사', 1),
('STEEL',  '철골공사', 2),
('TILE',   '타일공사', 3),
('WATERP', '방수공사', 4),
('PAINT',  '도장공사', 5),
('WINDOW', '창호공사', 6),
('INSUL',  '단열공사', 7);
