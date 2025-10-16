import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '../types/products';

const FAVORITES_STORAGE_KEY = 'kids_scanner_favorites';

interface FavoritesState {
  favorites: Product[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadFavorites: () => Promise<void>;
  addFavorite: (product: Product) => Promise<void>;
  removeFavorite: (productId: string) => Promise<void>;
  isFavorite: (productId: string) => boolean;
  clearFavorites: () => Promise<void>;
  clearError: () => void;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favorites: [],
  isLoading: false,
  error: null,

  loadFavorites: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      const favorites = stored ? JSON.parse(stored) : [];
      set({ favorites, isLoading: false });
    } catch (error) {
      console.error('Error loading favorites:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load favorites',
        isLoading: false,
        favorites: []
      });
    }
  },

  addFavorite: async (product: Product) => {
    try {
      const { favorites } = get();
      
      // Check if already favorited
      if (favorites.some(fav => fav.id === product.id)) {
        return;
      }

      const newFavorites = [...favorites, product];
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavorites));
      set({ favorites: newFavorites });
    } catch (error) {
      console.error('Error adding favorite:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to add favorite'
      });
    }
  },

  removeFavorite: async (productId: string) => {
    try {
      const { favorites } = get();
      const newFavorites = favorites.filter(fav => fav.id !== productId);
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavorites));
      set({ favorites: newFavorites });
    } catch (error) {
      console.error('Error removing favorite:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to remove favorite'
      });
    }
  },

  isFavorite: (productId: string) => {
    const { favorites } = get();
    return favorites.some(fav => fav.id === productId);
  },

  clearFavorites: async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_STORAGE_KEY);
      set({ favorites: [] });
    } catch (error) {
      console.error('Error clearing favorites:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to clear favorites'
      });
    }
  },

  clearError: () => set({ error: null }),
}));
