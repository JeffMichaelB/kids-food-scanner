// Product domain types for Kids Food Scanner

export type AgeBand = '0-6m' | '6-12m' | '1-2y' | '3-4y' | '5-8y';

export interface AgeBandInfo {
  key: AgeBand;
  label: string;
  order: number;
}

export interface NutritionPer100 {
  energy_kcal?: number;
  energy_kj?: number;
  fat_g?: number;
  saturated_fat_g?: number;
  carbohydrates_g?: number;
  sugars_g?: number;
  added_sugars_g?: number;
  fiber_g?: number;
  proteins_g?: number;
  salt_g?: number;
  sodium_mg?: number;
  calcium_mg?: number;
  iron_mg?: number;
  vitamin_d_iu?: number;
  vitamin_c_mg?: number;
}

export interface ScoreComponents {
  nutrition_score: number; // 0-60
  additives_score: number; // 0-30
  organic_score: number; // 0-10
  growth_shield_bonus: number; // bonus points
  total_before_shield: number;
  final_score: number; // 0-100
}

export interface CategoryPercentiles {
  sugar_percentile?: number;
  sodium_percentile?: number;
  score_percentile?: number;
  [key: string]: number | undefined;
}

export interface AgeBandMetrics {
  sugar_limit_pct?: number; // % of daily limit
  sodium_limit_pct?: number;
  sat_fat_limit_pct?: number;
  positives: {
    calcium_pct?: number; // % of RDA
    vitamin_d_pct?: number;
    iron_pct?: number;
    fiber_pct?: number;
  };
}

export interface AdditiveInsight {
  code: string; // E102, Red 40, etc.
  name: string;
  class: string; // color, preservative, etc.
  risk_tier: number; // 1-3
  adi_mg_per_kg_per_day?: number;
  adi_percentage?: number; // % of ADI for this serving
  sensitivity_flag: boolean;
  evidence_summary?: string;
  evidence_strength?: string;
  sources?: string[];
}

export interface SafetyNote {
  age_band_key: AgeBand;
  rule_type: 'avoid' | 'caution' | 'info';
  rationale: string;
  sources?: string[];
}

export interface NutrientSnapshot {
  nutrient: string;
  amount_per_serving: string;
  percent_daily_limit?: number;
  percent_rda_goal?: number;
  verdict: 'low' | 'moderate' | 'high' | 'excellent';
}

export interface Alternative {
  product_id: string;
  name: string;
  brand?: string;
  score_total: number;
  metric_deltas: {
    sugar_improvement?: string; // "-40% sugar"
    sodium_improvement?: string;
    additive_improvement?: string;
    [key: string]: string | undefined;
  };
  barcode: string;
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand?: string;
  quantity?: string;
  categories: string[];
  labels: string[];
  images: string[];
  organic_flag: boolean;
  nutrition_per_100: NutritionPer100;
  serving_size_ref?: string;
  score_total?: number;
  score_components?: ScoreComponents;
  category_percentiles?: CategoryPercentiles;
  treat_class?: 'occasional' | 'regular' | 'frequent';
  good_better_best?: 'good' | 'better' | 'best';
  computed_at?: string;
  source_updated_at?: string;
}

export interface ProductDetail extends Product {
  age_band_metrics?: AgeBandMetrics;
  adi_insights?: AdditiveInsight[];
  nutrient_snapshot?: NutrientSnapshot[];
  safety_notes?: SafetyNote[];
  alternatives_preview?: Alternative[];
}

export interface ExpertSummary {
  product_id: string;
  age_band_key: AgeBand;
  locale: string;
  excerpt_short: string;
  summary_full: string;
  updated_at: string;
}

export interface ScanEvent {
  id: string;
  user_id: string;
  product_id: string;
  timestamp: string;
  serving_size?: string;
  score_total?: number;
  key_risks: string[];
  key_benefits: string[];
}

export interface UserProfile {
  user_id: string;
  name: string;
  child_age_band_key: AgeBand;
  preferences: {
    gluten_free?: boolean;
    lactose_free?: boolean;
    palm_oil?: boolean;
    dyes?: boolean;
    nuts?: boolean;
    [key: string]: boolean | undefined;
  };
}

export interface UsageCounter {
  user_id: string;
  date: string;
  metric: string;
  count: number;
}

export interface EntitlementCache {
  user_id: string;
  entitlement_key: string;
  value: boolean;
}

// API Response types
export interface FetchAndScoreResponse {
  product: ProductDetail;
  alternatives_preview?: Alternative[];
}

export interface ExpertSummaryResponse {
  excerpt_short: string;
  summary_full: string;
}

export interface FindAlternativesResponse {
  alternatives: Alternative[];
}

export interface SearchProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

// Badge types
export type BadgeType = 
  | 'sugar_spike' 
  | 'additive_alert' 
  | 'treat' 
  | 'bone_support' 
  | 'brain_support' 
  | 'organic' 
  | 'high_protein' 
  | 'high_fiber';

export interface Badge {
  type: BadgeType;
  label: string;
  icon: string;
  color: 'green' | 'yellow' | 'orange' | 'red';
}

// Content template types
export interface ContentTemplate {
  key: string;
  title: string;
  short_text: string;
  long_text: string;
  tags: string[];
}

// Insight types for dashboard
export interface TrendInsight {
  id: string;
  title: string;
  description: string;
  trend_direction: 'up' | 'down' | 'stable';
  value: string;
  period: string;
}

export interface TipInsight {
  id: string;
  title: string;
  description: string;
  action_text?: string;
  category: 'nutrition' | 'safety' | 'alternatives';
}
