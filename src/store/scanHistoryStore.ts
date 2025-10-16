import { create } from 'zustand';
import { supabase } from '../utils/api/supabaseClient';
import type { ScanEvent, Product } from '../types/products';

interface ScanHistoryState {
  scans: (ScanEvent & { product?: Product })[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadHistory: (limit?: number) => Promise<void>;
  addScan: (scan: Omit<ScanEvent, 'id' | 'user_id' | 'timestamp'>) => Promise<void>;
  clearHistory: () => Promise<void>;
  clearError: () => void;
}

export const useScanHistoryStore = create<ScanHistoryState>((set, get) => ({
  scans: [],
  isLoading: false,
  error: null,

  loadHistory: async (limit = 50) => {
    set({ isLoading: true, error: null });
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ scans: [], isLoading: false });
        return;
      }

      const { data, error } = await supabase
        .from('scan_events')
        .select(`
          *,
          product:products(*)
        `)
        .eq('user_id', user.id)
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) throw error;

      set({ scans: data || [], isLoading: false });
    } catch (error) {
      console.error('Error loading scan history:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load scan history',
        isLoading: false 
      });
    }
  },

  addScan: async (scanData: Omit<ScanEvent, 'id' | 'user_id' | 'timestamp'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('scan_events')
        .insert({
          user_id: user.id,
          timestamp: new Date().toISOString(),
          ...scanData,
        })
        .select(`
          *,
          product:products(*)
        `)
        .single();

      if (error) throw error;

      // Add to the beginning of the list
      const { scans } = get();
      set({ scans: [data, ...scans] });
    } catch (error) {
      console.error('Error adding scan:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to save scan'
      });
    }
  },

  clearHistory: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('scan_events')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      set({ scans: [], isLoading: false });
    } catch (error) {
      console.error('Error clearing history:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to clear history',
        isLoading: false 
      });
    }
  },

  clearError: () => set({ error: null }),
}));
