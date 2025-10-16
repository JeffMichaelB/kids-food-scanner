-- Kids Food Scanner Database Schema
-- This file contains all table definitions, indexes, and seed data

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Age bands table
CREATE TABLE age_bands (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  "order" INTEGER NOT NULL
);

-- Insert age band data
INSERT INTO age_bands (key, label, "order") VALUES
  ('0-6m', 'Newborn (0-6 months)', 1),
  ('6-12m', 'Infant (6-12 months)', 2),
  ('1-2y', 'Toddler (1-2 years)', 3),
  ('3-4y', 'Preschooler (3-4 years)', 4),
  ('5-8y', 'Early School Age (5-8 years)', 5);

-- Nutrient limits per age band
CREATE TABLE nutrient_limits_age_band (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  age_band_key TEXT NOT NULL REFERENCES age_bands(key),
  metric TEXT NOT NULL, -- sugar_added_g, sodium_mg, sat_fat_g, etc.
  per_meal_limit DECIMAL,
  per_snack_limit DECIMAL,
  daily_limit DECIMAL,
  rda_goal DECIMAL, -- for protein, fiber, calcium, vitamin_d, iron
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert nutrient limits (example data - adjust based on actual guidelines)
INSERT INTO nutrient_limits_age_band (age_band_key, metric, per_snack_limit, daily_limit, rda_goal) VALUES
  -- Sugar limits (grams added sugar)
  ('0-6m', 'sugar_added_g', 0, 0, NULL),
  ('6-12m', 'sugar_added_g', 2, 6, NULL),
  ('1-2y', 'sugar_added_g', 6, 24, NULL),
  ('3-4y', 'sugar_added_g', 6, 24, NULL),
  ('5-8y', 'sugar_added_g', 8, 32, NULL),
  
  -- Sodium limits (mg)
  ('0-6m', 'sodium_mg', 50, 200, NULL),
  ('6-12m', 'sodium_mg', 100, 400, NULL),
  ('1-2y', 'sodium_mg', 200, 800, NULL),
  ('3-4y', 'sodium_mg', 300, 1200, NULL),
  ('5-8y', 'sodium_mg', 400, 1600, NULL),
  
  -- Calcium goals (mg)
  ('0-6m', 'calcium_mg', NULL, NULL, 200),
  ('6-12m', 'calcium_mg', NULL, NULL, 260),
  ('1-2y', 'calcium_mg', NULL, NULL, 700),
  ('3-4y', 'calcium_mg', NULL, NULL, 1000),
  ('5-8y', 'calcium_mg', NULL, NULL, 1000),
  
  -- Vitamin D goals (IU)
  ('0-6m', 'vitamin_d_iu', NULL, NULL, 400),
  ('6-12m', 'vitamin_d_iu', NULL, NULL, 400),
  ('1-2y', 'vitamin_d_iu', NULL, NULL, 600),
  ('3-4y', 'vitamin_d_iu', NULL, NULL, 600),
  ('5-8y', 'vitamin_d_iu', NULL, NULL, 600),
  
  -- Iron goals (mg)
  ('0-6m', 'iron_mg', NULL, NULL, 0.27),
  ('6-12m', 'iron_mg', NULL, NULL, 11),
  ('1-2y', 'iron_mg', NULL, NULL, 7),
  ('3-4y', 'iron_mg', NULL, NULL, 10),
  ('5-8y', 'iron_mg', NULL, NULL, 10);

-- Additives reference table
CREATE TABLE additives_reference (
  code TEXT PRIMARY KEY, -- E102, Red 40, etc.
  name TEXT NOT NULL,
  class TEXT NOT NULL, -- color, preservative, sweetener, etc.
  risk_tier INTEGER NOT NULL DEFAULT 1, -- 1=low, 2=medium, 3=high
  adi_mg_per_kg_per_day DECIMAL, -- Acceptable Daily Intake
  sensitivity_flag BOOLEAN DEFAULT FALSE,
  evidence_summary TEXT,
  evidence_strength TEXT, -- limited, moderate, strong
  sources TEXT[], -- array of URLs/citations
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert common additives
INSERT INTO additives_reference (code, name, class, risk_tier, adi_mg_per_kg_per_day, sensitivity_flag, evidence_summary, evidence_strength, sources) VALUES
  ('E102', 'Tartrazine (Yellow 5)', 'color', 2, 7.5, TRUE, 'May cause hyperactivity in sensitive children. Some studies suggest behavioral changes.', 'moderate', ARRAY['https://www.efsa.europa.eu/en/efsajournal/pub/1331']),
  ('E110', 'Sunset Yellow (Yellow 6)', 'color', 2, 4.0, TRUE, 'Associated with hyperactivity in some children. Limited evidence of behavioral effects.', 'limited', ARRAY['https://www.efsa.europa.eu/en/efsajournal/pub/1331']),
  ('E129', 'Allura Red (Red 40)', 'color', 2, 7.0, TRUE, 'Most commonly used red dye. Some children may show sensitivity.', 'limited', ARRAY['https://www.fda.gov/food/food-additives-petitions/food-additive-status-list']),
  ('E211', 'Sodium Benzoate', 'preservative', 1, 5.0, FALSE, 'Generally recognized as safe. May interact with vitamin C to form benzene in acidic conditions.', 'moderate', ARRAY['https://www.fda.gov/food/food-additives-petitions/food-additive-status-list']),
  ('E621', 'Monosodium Glutamate (MSG)', 'flavor_enhancer', 1, NULL, TRUE, 'Generally safe but some people report sensitivity symptoms.', 'limited', ARRAY['https://www.fda.gov/food/food-additives-petitions/questions-and-answers-monosodium-glutamate-msg']);

-- Safety rules table
CREATE TABLE safety_rules (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  age_band_key TEXT NOT NULL REFERENCES age_bands(key),
  category_key TEXT, -- honey, nuts, etc.
  ingredient_or_label TEXT, -- specific ingredient to flag
  rule_type TEXT NOT NULL, -- avoid, caution, info
  rationale TEXT NOT NULL,
  sources TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert safety rules
INSERT INTO safety_rules (age_band_key, ingredient_or_label, rule_type, rationale, sources) VALUES
  ('0-6m', 'honey', 'avoid', 'Risk of infant botulism in babies under 12 months', ARRAY['https://www.cdc.gov/botulism/prevention.html']),
  ('6-12m', 'honey', 'avoid', 'Risk of infant botulism in babies under 12 months', ARRAY['https://www.cdc.gov/botulism/prevention.html']),
  ('0-6m', 'salt', 'avoid', 'Kidneys cannot process added salt effectively', ARRAY['https://www.nhs.uk/conditions/baby/weaning-and-feeding/babys-first-solid-foods/']),
  ('6-12m', 'whole_nuts', 'avoid', 'Choking hazard for infants and toddlers', ARRAY['https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Choking-Prevention.aspx']);

-- Content templates for learn more sections
CREATE TABLE content_templates (
  key TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  short_text TEXT NOT NULL,
  long_text TEXT NOT NULL,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert content templates
INSERT INTO content_templates (key, title, short_text, long_text, tags) VALUES
  ('adi', 'What is ADI?', 'ADI stands for Acceptable Daily Intake - the amount considered safe per day.', 'Acceptable Daily Intake (ADI) is the maximum amount of a food additive that can be consumed daily over a lifetime without posing a health risk. It''s expressed as milligrams per kilogram of body weight per day (mg/kg/day). ADI values are set by regulatory agencies like the FDA and EFSA based on extensive safety studies, typically with large safety margins built in.', ARRAY['ADI', 'safety', 'additives']),
  ('ultra_processed', 'Ultra-processed Foods', 'Foods with many ingredients you wouldn''t use at home.', 'Ultra-processed foods are industrial formulations made from substances derived from foods or synthesized from other organic sources. They typically contain five or more ingredients including preservatives, emulsifiers, sweeteners, and artificial colors or flavors. Examples include packaged snacks, sugary drinks, and ready meals. The NOVA classification system categorizes these as Group 4 foods.', ARRAY['NOVA', 'processing', 'ingredients']),
  ('artificial_colors', 'Artificial Colors', 'Synthetic dyes used to make food more colorful.', 'Artificial food colors are synthetic dyes used to enhance the appearance of foods and beverages. Common ones include Red 40, Yellow 5, and Blue 1. While approved for use, some studies suggest certain artificial colors may contribute to hyperactivity in sensitive children. Many are derived from petroleum and require safety testing before approval.', ARRAY['colors', 'dyes', 'additives', 'hyperactivity']);

-- Products table
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  barcode TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  quantity TEXT, -- "500g", "1L", etc.
  categories TEXT[], -- array of category strings
  labels TEXT[], -- organic, gluten-free, etc.
  images TEXT[], -- array of image URLs
  organic_flag BOOLEAN DEFAULT FALSE,
  nutrition_per_100 JSONB, -- nutrition facts per 100g/ml
  serving_size_ref TEXT, -- reference serving size
  score_total INTEGER, -- 0-100 score
  score_components JSONB, -- breakdown of scoring
  category_percentiles JSONB, -- percentiles within category
  treat_class TEXT, -- occasional, regular, etc.
  good_better_best TEXT, -- good, better, best
  computed_at TIMESTAMP WITH TIME ZONE,
  source_updated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ingredients table
CREATE TABLE ingredients (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  risk_level INTEGER DEFAULT 1, -- 1=low, 2=medium, 3=high
  is_allergen BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product ingredients junction table
CREATE TABLE product_ingredients (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  ingredient_id UUID NOT NULL REFERENCES ingredients(id),
  additive_code TEXT REFERENCES additives_reference(code),
  quantity_estimate TEXT, -- rough estimate if available
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, ingredient_id)
);

-- User profiles table
CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY, -- matches auth.users.id
  name TEXT NOT NULL,
  child_age_band_key TEXT NOT NULL REFERENCES age_bands(key),
  preferences JSONB DEFAULT '{}', -- gluten_free, lactose_free, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expert summaries table
CREATE TABLE expert_summaries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  age_band_key TEXT NOT NULL REFERENCES age_bands(key),
  locale TEXT NOT NULL DEFAULT 'en',
  excerpt_short TEXT NOT NULL,
  summary_full TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, age_band_key, locale)
);

-- Scan events table
CREATE TABLE scan_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL, -- references auth.users.id
  product_id UUID NOT NULL REFERENCES products(id),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  serving_size TEXT,
  score_total INTEGER,
  key_risks TEXT[],
  key_benefits TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alternatives cache table
CREATE TABLE alternatives_cache (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  alternatives JSONB NOT NULL, -- array of {product_id, metric_deltas}
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id)
);

-- Category stats table
CREATE TABLE category_stats (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category_key TEXT NOT NULL,
  metric TEXT NOT NULL, -- sugar, sodium, score, etc.
  distribution_snapshot JSONB NOT NULL, -- percentiles, mean, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_key, metric)
);

-- Usage counters for free tier limits
CREATE TABLE usage_counters (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL, -- references auth.users.id
  date DATE NOT NULL,
  metric TEXT NOT NULL, -- "scans"
  count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date, metric)
);

-- Entitlements cache (mirror of RevenueCat)
CREATE TABLE entitlements_cache (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL, -- references auth.users.id
  entitlement_key TEXT NOT NULL, -- "premium"
  value BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, entitlement_key)
);

-- Create indexes for performance
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_categories ON products USING GIN(categories);
CREATE INDEX idx_products_score ON products(score_total);
CREATE INDEX idx_products_computed_at ON products(computed_at);

CREATE INDEX idx_product_ingredients_product_id ON product_ingredients(product_id);
CREATE INDEX idx_product_ingredients_ingredient_id ON product_ingredients(ingredient_id);

CREATE INDEX idx_scan_events_user_id ON scan_events(user_id);
CREATE INDEX idx_scan_events_product_id ON scan_events(product_id);
CREATE INDEX idx_scan_events_timestamp ON scan_events(timestamp);

CREATE INDEX idx_expert_summaries_product_age ON expert_summaries(product_id, age_band_key);

CREATE INDEX idx_usage_counters_user_date ON usage_counters(user_id, date);
CREATE INDEX idx_entitlements_cache_user_id ON entitlements_cache(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE entitlements_cache ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own scan events" ON scan_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scan events" ON scan_events FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own usage counters" ON usage_counters FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own usage counters" ON usage_counters FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own usage counters" ON usage_counters FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own entitlements" ON entitlements_cache FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role can manage entitlements" ON entitlements_cache FOR ALL USING (auth.role() = 'service_role');
