import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProductDetail } from '../../types/products';

const CACHE_PREFIX = 'product_cache_';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

interface CachedProduct {
  data: ProductDetail;
  timestamp: number;
}

class ProductCache {
  private getCacheKey(barcode: string): string {
    return `${CACHE_PREFIX}${barcode}`;
  }

  async get(barcode: string): Promise<ProductDetail | null> {
    try {
      const cacheKey = this.getCacheKey(barcode);
      const cached = await AsyncStorage.getItem(cacheKey);
      
      if (!cached) return null;

      const { data, timestamp }: CachedProduct = JSON.parse(cached);
      const now = Date.now();
      
      // Check if cache is still valid
      if (now - timestamp > CACHE_TTL) {
        // Cache expired, remove it
        await AsyncStorage.removeItem(cacheKey);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error reading from product cache:', error);
      return null;
    }
  }

  async set(barcode: string, product: ProductDetail): Promise<void> {
    try {
      const cacheKey = this.getCacheKey(barcode);
      const cacheData: CachedProduct = {
        data: product,
        timestamp: Date.now(),
      };
      
      await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error writing to product cache:', error);
    }
  }

  async remove(barcode: string): Promise<void> {
    try {
      const cacheKey = this.getCacheKey(barcode);
      await AsyncStorage.removeItem(cacheKey);
    } catch (error) {
      console.error('Error removing from product cache:', error);
    }
  }

  async clear(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Error clearing product cache:', error);
    }
  }

  async getSize(): Promise<number> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return keys.filter(key => key.startsWith(CACHE_PREFIX)).length;
    } catch (error) {
      console.error('Error getting cache size:', error);
      return 0;
    }
  }

  async cleanup(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
      const now = Date.now();
      
      for (const key of cacheKeys) {
        const cached = await AsyncStorage.getItem(key);
        if (cached) {
          const { timestamp }: CachedProduct = JSON.parse(cached);
          if (now - timestamp > CACHE_TTL) {
            await AsyncStorage.removeItem(key);
          }
        }
      }
    } catch (error) {
      console.error('Error cleaning up product cache:', error);
    }
  }
}

export const productCache = new ProductCache();
