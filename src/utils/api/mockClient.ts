// Mock API client for testing without backend
import type { ProductDetail, ExpertSummaryResponse, Alternative } from '../../types/products';

// Mock product data for testing
const mockProducts: Record<string, ProductDetail> = {
  '5449000000996': { // Coca-Cola
    id: 'mock-1',
    barcode: '5449000000996',
    name: 'Coca-Cola Classic',
    brand: 'Coca-Cola',
    quantity: '330ml',
    categories: ['soft-drinks', 'beverages', 'carbonated-drinks'],
    labels: ['high-caffeine'],
    images: [],
    organic_flag: false,
    nutrition_per_100: {
      energy_kcal: 42,
      carbohydrates_g: 10.6,
      sugars_g: 10.6,
      sodium_mg: 2,
      proteins_g: 0,
      fat_g: 0,
    },
    score_total: 25,
    treat_class: 'occasional',
    good_better_best: 'good',
    age_band_metrics: {
      sugar_limit_pct: 85,
      positives: {}
    },
    adi_insights: [],
    safety_notes: []
  },
  '016000275287': { // Cheerios
    id: 'mock-2', 
    barcode: '016000275287',
    name: 'Honey Nut Cheerios',
    brand: 'General Mills',
    quantity: '340g',
    categories: ['cereals', 'breakfast', 'whole-grain'],
    labels: ['whole-grain', 'fortified'],
    images: [],
    organic_flag: false,
    nutrition_per_100: {
      energy_kcal: 367,
      proteins_g: 8.9,
      carbohydrates_g: 74,
      sugars_g: 9.3,
      fiber_g: 7.4,
      fat_g: 6.5,
      sodium_mg: 587,
      calcium_mg: 233,
      iron_mg: 18,
    },
    score_total: 72,
    treat_class: 'regular',
    good_better_best: 'better',
    age_band_metrics: {
      sugar_limit_pct: 45,
      sodium_limit_pct: 65,
      positives: {
        calcium_pct: 25,
        iron_pct: 90,
        fiber_pct: 35
      }
    },
    adi_insights: [],
    safety_notes: []
  }
};

export class MockEdgeClient {
  async fetchAndScore(barcode: string) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const product = mockProducts[barcode];
    if (!product) {
      throw new Error('Product not found');
    }
    
    return { product };
  }

  async getExpertSummary(productId: string, ageBandKey: string): Promise<ExpertSummaryResponse> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    if (productId === 'mock-1') {
      return {
        excerpt_short: "This soft drink is high in sugar and best enjoyed as an occasional treat.",
        summary_full: "Coca-Cola contains 10.6g of sugar per 100ml, which is quite high for young children. For a 3-4 year old, this represents about 85% of their recommended daily sugar limit in just one serving. While it's fine as an occasional treat during special occasions, it shouldn't be a regular part of their diet. The caffeine content may also affect sleep patterns in sensitive children."
      };
    } else {
      return {
        excerpt_short: "A good breakfast choice with whole grains and added vitamins, though watch the sugar content.",
        summary_full: "Honey Nut Cheerios provides beneficial whole grains and is fortified with important nutrients like iron and calcium. The 8.9g of protein per 100g helps support growth, and the 7.4g of fiber aids digestion. However, the 9.3g of sugar per 100g means portion control is important. For 3-4 year olds, a 30g serving provides good nutrition without exceeding sugar recommendations when paired with milk."
      };
    }
  }

  async findAlternatives(productId: string) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const alternatives: Alternative[] = [
      {
        product_id: 'alt-1',
        name: 'Organic Apple Juice',
        brand: 'Simply Organic',
        score_total: 65,
        barcode: 'ALT001',
        metric_deltas: {
          sugar_improvement: '-30% sugar',
          additive_improvement: 'No artificial additives'
        }
      }
    ];
    
    return { alternatives };
  }

  async searchProducts(query: string) {
    throw new Error('Premium subscription required for product search');
  }
}

export const mockEdgeClient = new MockEdgeClient();
