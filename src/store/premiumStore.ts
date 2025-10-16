import { create } from 'zustand';
import { supabase } from '../utils/api/supabaseClient';
import type { EntitlementCache, UsageCounter } from '../types/products';

interface PremiumState {
  isPremium: boolean;
  isLoading: boolean;
  error: string | null;
  dailyScansUsed: number;
  dailyScansLimit: number;
  
  // Actions
  loadEntitlements: () => Promise<void>;
  checkUsageQuota: () => Promise<void>;
  incrementUsage: (metric: string) => Promise<void>;
  hasReachedLimit: () => boolean;
  clearError: () => void;
}

const FREE_DAILY_SCAN_LIMIT = 10; // Configurable limit for free users

export const usePremiumStore = create<PremiumState>((set, get) => ({
  isPremium: false,
  isLoading: false,
  error: null,
  dailyScansUsed: 0,
  dailyScansLimit: FREE_DAILY_SCAN_LIMIT,

  loadEntitlements: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ isPremium: false, isLoading: false });
        return;
      }

      const { data, error } = await supabase
        .from('entitlements_cache')
        .select('*')
        .eq('user_id', user.id)
        .eq('entitlement_key', 'premium')
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      const isPremium = data?.value || false;
      set({ 
        isPremium,
        dailyScansLimit: isPremium ? Infinity : FREE_DAILY_SCAN_LIMIT,
        isLoading: false 
      });
    } catch (error) {
      console.error('Error loading entitlements:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load premium status',
        isLoading: false 
      });
    }
  },

  checkUsageQuota: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('usage_counters')
        .select('count')
        .eq('user_id', user.id)
        .eq('date', today)
        .eq('metric', 'scans')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      set({ dailyScansUsed: data?.count || 0 });
    } catch (error) {
      console.error('Error checking usage quota:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to check usage quota'
      });
    }
  },

  incrementUsage: async (metric: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('usage_counters')
        .upsert({
          user_id: user.id,
          date: today,
          metric,
          count: 1,
        }, {
          onConflict: 'user_id,date,metric',
          ignoreDuplicates: false,
        })
        .select()
        .single();

      if (error) {
        // If upsert failed, try to increment existing record
        const { error: updateError } = await supabase.rpc('increment_usage_counter', {
          p_user_id: user.id,
          p_date: today,
          p_metric: metric,
        });
        
        if (updateError) throw updateError;
      }

      if (metric === 'scans') {
        const { dailyScansUsed } = get();
        set({ dailyScansUsed: dailyScansUsed + 1 });
      }
    } catch (error) {
      console.error('Error incrementing usage:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update usage'
      });
    }
  },

  hasReachedLimit: () => {
    const { isPremium, dailyScansUsed, dailyScansLimit } = get();
    return !isPremium && dailyScansUsed >= dailyScansLimit;
  },

  clearError: () => set({ error: null }),
}));
