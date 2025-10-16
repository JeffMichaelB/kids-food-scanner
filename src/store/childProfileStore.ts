import { create } from 'zustand';
import { supabase } from '../utils/api/supabaseClient';
import type { UserProfile, AgeBand } from '../types/products';

interface ChildProfileState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Omit<UserProfile, 'user_id'>>) => Promise<void>;
  createProfile: (name: string, ageBand: AgeBand) => Promise<void>;
  setPreference: (key: string, value: boolean) => Promise<void>;
  clearError: () => void;
}

export const useChildProfileStore = create<ChildProfileState>((set, get) => ({
  profile: null,
  isLoading: false,
  error: null,

  loadProfile: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        set({ profile: null, isLoading: false });
        return;
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      set({ profile: data || null, isLoading: false });
    } catch (error) {
      console.error('Error loading profile:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load profile',
        isLoading: false 
      });
    }
  },

  createProfile: async (name: string, ageBand: AgeBand) => {
    set({ isLoading: true, error: null });
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const newProfile: Omit<UserProfile, 'user_id'> = {
        name,
        child_age_band_key: ageBand,
        preferences: {},
      };

      const { data, error } = await supabase
        .from('user_profiles')
        .insert({
          user_id: user.id,
          ...newProfile,
        })
        .select()
        .single();

      if (error) throw error;

      set({ 
        profile: { user_id: user.id, ...newProfile },
        isLoading: false 
      });
    } catch (error) {
      console.error('Error creating profile:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create profile',
        isLoading: false 
      });
    }
  },

  updateProfile: async (updates: Partial<Omit<UserProfile, 'user_id'>>) => {
    const { profile } = get();
    if (!profile) return;

    set({ isLoading: true, error: null });
    
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', profile.user_id);

      if (error) throw error;

      set({ 
        profile: { ...profile, ...updates },
        isLoading: false 
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update profile',
        isLoading: false 
      });
    }
  },

  setPreference: async (key: string, value: boolean) => {
    const { profile, updateProfile } = get();
    if (!profile) return;

    const newPreferences = {
      ...profile.preferences,
      [key]: value,
    };

    await updateProfile({ preferences: newPreferences });
  },

  clearError: () => set({ error: null }),
}));
