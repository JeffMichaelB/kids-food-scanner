import type { NutritionPer100, Product, ProductDetail } from '../../types/products';

// Open Food Facts API response interface
export interface OpenFoodFactsProduct {
  code: string;
  product_name?: string;
  brands?: string;
  quantity?: string;
  categories_tags?: string[];
  labels_tags?: string[];
  image_url?: string;
  nutriments?: {
    energy_kcal_100g?: number;
    energy_kj_100g?: number;
    fat_100g?: number;
    'saturated-fat_100g'?: number;
    carbohydrates_100g?: number;
    sugars_100g?: number;
    fiber_100g?: number;
    proteins_100g?: number;
    salt_100g?: number;
    sodium_100g?: number;
    calcium_100g?: number;
    iron_100g?: number;
    'vitamin-d_100g'?: number;
    'vitamin-c_100g'?: number;
  };
  additives_tags?: string[];
  ingredients_analysis_tags?: string[];
}

/**
 * Normalizes Open Food Facts nutrition data to our standard format
 */
export function normalizeNutrition(nutriments: any): NutritionPer100 {
  if (!nutriments) return {};

  return {
    energy_kcal: nutriments.energy_kcal_100g,
    energy_kj: nutriments.energy_kj_100g,
    fat_g: nutriments.fat_100g,
    saturated_fat_g: nutriments['saturated-fat_100g'],
    carbohydrates_g: nutriments.carbohydrates_100g,
    sugars_g: nutriments.sugars_100g,
    added_sugars_g: nutriments.sugars_100g, // Approximation - OFF doesn't distinguish added vs natural
    fiber_g: nutriments.fiber_100g,
    proteins_g: nutriments.proteins_100g,
    salt_g: nutriments.salt_100g,
    sodium_mg: nutriments.sodium_100g ? nutriments.sodium_100g * 1000 : 
               nutriments.salt_100g ? nutriments.salt_100g * 400 : undefined, // Convert salt to sodium (salt = sodium * 2.5)
    calcium_mg: nutriments.calcium_100g,
    iron_mg: nutriments.iron_100g,
    vitamin_d_iu: nutriments['vitamin-d_100g'],
    vitamin_c_mg: nutriments['vitamin-c_100g'],
  };
}

/**
 * Normalizes Open Food Facts product data to our standard format
 */
export function normalizeProduct(offProduct: OpenFoodFactsProduct): Omit<Product, 'id'> {
  return {
    barcode: offProduct.code,
    name: offProduct.product_name || 'Unknown Product',
    brand: offProduct.brands || undefined,
    quantity: offProduct.quantity || undefined,
    categories: normalizeCategories(offProduct.categories_tags || []),
    labels: normalizeLabels(offProduct.labels_tags || []),
    images: offProduct.image_url ? [offProduct.image_url] : [],
    organic_flag: isOrganic(offProduct.labels_tags || []),
    nutrition_per_100: normalizeNutrition(offProduct.nutriments),
    serving_size_ref: '100g', // Default serving size
    computed_at: new Date().toISOString(),
    source_updated_at: new Date().toISOString(),
  };
}

/**
 * Normalizes category tags from Open Food Facts
 */
export function normalizeCategories(categoryTags: string[]): string[] {
  return categoryTags
    .map(tag => tag.replace(/^en:/, '')) // Remove language prefix
    .map(tag => tag.replace(/-/g, ' ')) // Replace hyphens with spaces
    .map(tag => capitalizeWords(tag))
    .filter(tag => tag.length > 0)
    .slice(0, 10); // Limit to 10 categories
}

/**
 * Normalizes label tags from Open Food Facts
 */
export function normalizeLabels(labelTags: string[]): string[] {
  return labelTags
    .map(tag => tag.replace(/^en:/, '')) // Remove language prefix
    .map(tag => tag.replace(/-/g, ' ')) // Replace hyphens with spaces
    .map(tag => capitalizeWords(tag))
    .filter(tag => tag.length > 0)
    .slice(0, 15); // Limit to 15 labels
}

/**
 * Determines if a product is organic based on labels
 */
export function isOrganic(labelTags: string[]): boolean {
  const organicKeywords = ['organic', 'bio', 'ecological'];
  return labelTags.some(tag => 
    organicKeywords.some(keyword => 
      tag.toLowerCase().includes(keyword)
    )
  );
}

/**
 * Capitalizes the first letter of each word
 */
function capitalizeWords(str: string): string {
  return str
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Determines treat class based on categories
 */
export function determineTreatClass(categories: string[]): 'occasional' | 'regular' | 'frequent' {
  const treatCategories = [
    'candy', 'chocolate', 'ice cream', 'cookies', 'cakes', 'sodas', 
    'soft drinks', 'sweets', 'confectionery', 'desserts', 'pastries'
  ];
  
  const hasTreatCategory = categories.some(cat => 
    treatCategories.some(treat => 
      cat.toLowerCase().includes(treat.toLowerCase())
    )
  );
  
  return hasTreatCategory ? 'occasional' : 'regular';
}

/**
 * Extracts additives from Open Food Facts data
 */
export function extractAdditives(offProduct: OpenFoodFactsProduct): string[] {
  if (!offProduct.additives_tags) return [];
  
  return offProduct.additives_tags
    .map(tag => tag.replace(/^en:/, '')) // Remove language prefix
    .filter(tag => tag.length > 0);
}

/**
 * Validates nutrition data for completeness
 */
export function validateNutritionData(nutrition: NutritionPer100): {
  isValid: boolean;
  missingFields: string[];
  warnings: string[];
} {
  const requiredFields = ['energy_kcal', 'carbohydrates_g', 'proteins_g', 'fat_g'];
  const importantFields = ['sugars_g', 'sodium_mg', 'fiber_g'];
  
  const missingFields: string[] = [];
  const warnings: string[] = [];
  
  // Check required fields
  requiredFields.forEach(field => {
    if (nutrition[field as keyof NutritionPer100] === undefined) {
      missingFields.push(field);
    }
  });
  
  // Check important fields
  importantFields.forEach(field => {
    if (nutrition[field as keyof NutritionPer100] === undefined) {
      warnings.push(`Missing ${field}`);
    }
  });
  
  // Validate ranges
  if (nutrition.energy_kcal && (nutrition.energy_kcal < 0 || nutrition.energy_kcal > 900)) {
    warnings.push('Energy value seems unusual');
  }
  
  if (nutrition.sugars_g && nutrition.carbohydrates_g && nutrition.sugars_g > nutrition.carbohydrates_g) {
    warnings.push('Sugars cannot exceed total carbohydrates');
  }
  
  return {
    isValid: missingFields.length === 0,
    missingFields,
    warnings,
  };
}

/**
 * Estimates serving size based on product category and quantity
 */
export function estimateServingSize(categories: string[], quantity?: string): string {
  // Default serving sizes by category
  const servingSizes: Record<string, string> = {
    'beverages': '250ml',
    'dairy': '200ml',
    'yogurt': '150g',
    'cheese': '30g',
    'bread': '30g',
    'cereals': '30g',
    'snacks': '25g',
    'chocolate': '20g',
    'candy': '15g',
    'cookies': '25g',
    'crackers': '20g',
  };
  
  // Find matching category
  for (const category of categories) {
    const lowerCategory = category.toLowerCase();
    for (const [key, size] of Object.entries(servingSizes)) {
      if (lowerCategory.includes(key)) {
        return size;
      }
    }
  }
  
  // Try to extract from quantity string
  if (quantity) {
    const match = quantity.match(/(\d+)\s*(g|ml|l)/i);
    if (match) {
      const amount = parseInt(match[1]);
      const unit = match[2].toLowerCase();
      
      // Estimate reasonable serving size
      if (unit === 'g') {
        if (amount <= 50) return `${amount}g`;
        if (amount <= 200) return `${Math.round(amount / 4)}g`;
        return `${Math.round(amount / 8)}g`;
      } else if (unit === 'ml') {
        if (amount <= 300) return `${amount}ml`;
        return `${Math.round(amount / 2)}ml`;
      } else if (unit === 'l') {
        return `${Math.round(amount * 250)}ml`;
      }
    }
  }
  
  return '100g'; // Default fallback
}
