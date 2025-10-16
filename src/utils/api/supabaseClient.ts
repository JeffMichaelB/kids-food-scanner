import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// These would typically come from environment variables
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types (generated from schema)
export interface Database {
  public: {
    Tables: {
      age_bands: {
        Row: {
          key: string;
          label: string;
          order: number;
        };
        Insert: {
          key: string;
          label: string;
          order: number;
        };
        Update: {
          key?: string;
          label?: string;
          order?: number;
        };
      };
      products: {
        Row: {
          id: string;
          barcode: string;
          name: string;
          brand: string | null;
          quantity: string | null;
          categories: string[];
          labels: string[];
          images: string[];
          organic_flag: boolean;
          nutrition_per_100: any; // JSONB
          serving_size_ref: string | null;
          score_total: number | null;
          score_components: any; // JSONB
          category_percentiles: any; // JSONB
          treat_class: string | null;
          good_better_best: string | null;
          computed_at: string | null;
          source_updated_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          barcode: string;
          name: string;
          brand?: string | null;
          quantity?: string | null;
          categories?: string[];
          labels?: string[];
          images?: string[];
          organic_flag?: boolean;
          nutrition_per_100?: any;
          serving_size_ref?: string | null;
          score_total?: number | null;
          score_components?: any;
          category_percentiles?: any;
          treat_class?: string | null;
          good_better_best?: string | null;
          computed_at?: string | null;
          source_updated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          barcode?: string;
          name?: string;
          brand?: string | null;
          quantity?: string | null;
          categories?: string[];
          labels?: string[];
          images?: string[];
          organic_flag?: boolean;
          nutrition_per_100?: any;
          serving_size_ref?: string | null;
          score_total?: number | null;
          score_components?: any;
          category_percentiles?: any;
          treat_class?: string | null;
          good_better_best?: string | null;
          computed_at?: string | null;
          source_updated_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_profiles: {
        Row: {
          user_id: string;
          name: string;
          child_age_band_key: string;
          preferences: any; // JSONB
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          name: string;
          child_age_band_key: string;
          preferences?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          name?: string;
          child_age_band_key?: string;
          preferences?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      scan_events: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          timestamp: string;
          serving_size: string | null;
          score_total: number | null;
          key_risks: string[];
          key_benefits: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          timestamp?: string;
          serving_size?: string | null;
          score_total?: number | null;
          key_risks?: string[];
          key_benefits?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          timestamp?: string;
          serving_size?: string | null;
          score_total?: number | null;
          key_risks?: string[];
          key_benefits?: string[];
          created_at?: string;
        };
      };
      expert_summaries: {
        Row: {
          id: string;
          product_id: string;
          age_band_key: string;
          locale: string;
          excerpt_short: string;
          summary_full: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          age_band_key: string;
          locale?: string;
          excerpt_short: string;
          summary_full: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          age_band_key?: string;
          locale?: string;
          excerpt_short?: string;
          summary_full?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      usage_counters: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          metric: string;
          count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          metric: string;
          count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          metric?: string;
          count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      entitlements_cache: {
        Row: {
          id: string;
          user_id: string;
          entitlement_key: string;
          value: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          entitlement_key: string;
          value: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          entitlement_key?: string;
          value?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
