import type { 
  Product, 
  ScoreComponents, 
  NutritionPer100,
  AgeBand 
} from '../../types/products';

/**
 * Calculates the overall product score based on nutrition, additives, and organic status
 */
export function calculateProductScore(
  product: Product,
  additives: string[] = [],
  ageBand?: AgeBand
): ScoreComponents {
  const nutrition = product.nutrition_per_100;
  
  // Base scores
  let nutritionScore = calculateNutritionScore(nutrition, ageBand);
  let additivesScore = calculateAdditivesScore(additives);
  let organicScore = product.organic_flag ? 10 : 0;
  
  // Growth shield bonus
  let growthShieldBonus = calculateGrowthShieldBonus(nutrition);
  
  const totalBeforeShield = Math.max(0, nutritionScore) + Math.max(0, additivesScore) + organicScore;
  const finalScore = Math.min(100, totalBeforeShield + growthShieldBonus);
  
  return {
    nutrition_score: Math.max(0, nutritionScore),
    additives_score: Math.max(0, additivesScore),
    organic_score: organicScore,
    growth_shield_bonus: growthShieldBonus,
    total_before_shield: totalBeforeShield,
    final_score: finalScore,
  };
}

/**
 * Calculates nutrition score (0-60 points)
 */
function calculateNutritionScore(nutrition: NutritionPer100, ageBand?: AgeBand): number {
  let score = 60; // Start with full nutrition score
  
  if (!nutrition) return 0;
  
  // Sugar penalties (scaled by age band if available)
  if (nutrition.sugars_g !== undefined) {
    const sugarThreshold = getSugarThreshold(ageBand);
    if (nutrition.sugars_g > sugarThreshold) {
      score -= Math.min(20, (nutrition.sugars_g - sugarThreshold) * 2);
    }
  }
  
  // Sodium penalties
  if (nutrition.sodium_mg !== undefined) {
    const sodiumThreshold = getSodiumThreshold(ageBand);
    if (nutrition.sodium_mg > sodiumThreshold) {
      score -= Math.min(15, (nutrition.sodium_mg - sodiumThreshold) / 100);
    }
  }
  
  // Saturated fat penalties
  if (nutrition.saturated_fat_g !== undefined) {
    const satFatThreshold = getSaturatedFatThreshold(ageBand);
    if (nutrition.saturated_fat_g > satFatThreshold) {
      score -= Math.min(10, (nutrition.saturated_fat_g - satFatThreshold) * 2);
    }
  }
  
  // Protein credits
  if (nutrition.proteins_g !== undefined) {
    const proteinGoal = getProteinGoal(ageBand);
    if (nutrition.proteins_g > proteinGoal) {
      score += Math.min(5, (nutrition.proteins_g - proteinGoal) / 2);
    }
  }
  
  // Fiber credits
  if (nutrition.fiber_g !== undefined) {
    const fiberGoal = getFiberGoal(ageBand);
    if (nutrition.fiber_g > fiberGoal) {
      score += Math.min(5, (nutrition.fiber_g - fiberGoal) / 2);
    }
  }
  
  return Math.max(0, score);
}

/**
 * Calculates additives score (0-30 points)
 */
function calculateAdditivesScore(additives: string[]): number {
  let score = 30; // Start with full additives score
  
  if (!additives || additives.length === 0) return score;
  
  // Penalty based on number and type of additives
  const additiveCount = additives.length;
  
  // Base penalty for having additives
  score -= Math.min(15, additiveCount * 2);
  
  // Additional penalties for high-risk additives
  const highRiskAdditives = additives.filter(additive => 
    isHighRiskAdditive(additive)
  );
  
  score -= Math.min(10, highRiskAdditives.length * 3);
  
  return Math.max(0, score);
}

/**
 * Calculates growth shield bonus (0-10 points)
 */
function calculateGrowthShieldBonus(nutrition: NutritionPer100): number {
  let bonus = 0;
  
  if (!nutrition) return bonus;
  
  // Calcium bonus
  if (nutrition.calcium_mg && nutrition.calcium_mg > 100) {
    bonus += Math.min(3, nutrition.calcium_mg / 100);
  }
  
  // Vitamin D bonus
  if (nutrition.vitamin_d_iu && nutrition.vitamin_d_iu > 40) {
    bonus += Math.min(3, nutrition.vitamin_d_iu / 40);
  }
  
  // Iron bonus
  if (nutrition.iron_mg && nutrition.iron_mg > 2) {
    bonus += Math.min(2, nutrition.iron_mg / 2);
  }
  
  // Fiber bonus
  if (nutrition.fiber_g && nutrition.fiber_g > 6) {
    bonus += Math.min(2, nutrition.fiber_g / 6);
  }
  
  return Math.min(10, bonus);
}

/**
 * Determines good/better/best classification
 */
export function determineGoodBetterBest(
  score: number,
  categoryPercentile?: number
): 'good' | 'better' | 'best' {
  // Primary classification based on absolute score
  if (score >= 80) return 'best';
  if (score >= 60) return 'better';
  
  // Consider category percentile if available
  if (categoryPercentile !== undefined) {
    if (categoryPercentile >= 75 && score >= 50) return 'better';
    if (categoryPercentile >= 90 && score >= 40) return 'best';
  }
  
  return 'good';
}

// Age-band specific thresholds
function getSugarThreshold(ageBand?: AgeBand): number {
  switch (ageBand) {
    case '0-6m': return 0;
    case '6-12m': return 5;
    case '1-2y': return 10;
    case '3-4y': return 12;
    case '5-8y': return 15;
    default: return 15;
  }
}

function getSodiumThreshold(ageBand?: AgeBand): number {
  switch (ageBand) {
    case '0-6m': return 50;
    case '6-12m': return 200;
    case '1-2y': return 300;
    case '3-4y': return 400;
    case '5-8y': return 500;
    default: return 400;
  }
}

function getSaturatedFatThreshold(ageBand?: AgeBand): number {
  switch (ageBand) {
    case '0-6m': return 2;
    case '6-12m': return 3;
    case '1-2y': return 4;
    case '3-4y': return 5;
    case '5-8y': return 6;
    default: return 5;
  }
}

function getProteinGoal(ageBand?: AgeBand): number {
  switch (ageBand) {
    case '0-6m': return 5;
    case '6-12m': return 8;
    case '1-2y': return 10;
    case '3-4y': return 12;
    case '5-8y': return 15;
    default: return 10;
  }
}

function getFiberGoal(ageBand?: AgeBand): number {
  switch (ageBand) {
    case '0-6m': return 0;
    case '6-12m': return 2;
    case '1-2y': return 4;
    case '3-4y': return 6;
    case '5-8y': return 8;
    default: return 6;
  }
}

/**
 * Checks if an additive is considered high risk
 */
function isHighRiskAdditive(additive: string): boolean {
  const highRiskAdditives = [
    'e102', 'e110', 'e129', 'e132', 'e133', 'e142', // Artificial colors
    'e210', 'e211', 'e212', 'e213', 'e214', 'e215', // Benzoates
    'e220', 'e221', 'e222', 'e223', 'e224', 'e225', // Sulfites
    'e249', 'e250', 'e251', 'e252', // Nitrites/Nitrates
    'tartrazine', 'sunset yellow', 'allura red', 'brilliant blue',
    'sodium benzoate', 'potassium sorbate',
  ];
  
  const normalizedAdditive = additive.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  return highRiskAdditives.some(risk => 
    normalizedAdditive.includes(risk.replace(/[^a-z0-9]/g, ''))
  );
}

/**
 * Calculates serving-adjusted nutrition values
 */
export function calculateServingNutrition(
  nutrition: NutritionPer100,
  servingSize: string
): NutritionPer100 {
  const multiplier = getServingMultiplier(servingSize);
  
  if (multiplier === 1) return nutrition;
  
  const adjusted: NutritionPer100 = {};
  
  Object.entries(nutrition).forEach(([key, value]) => {
    if (typeof value === 'number') {
      adjusted[key as keyof NutritionPer100] = value * multiplier;
    }
  });
  
  return adjusted;
}

/**
 * Gets multiplier for converting per-100g values to serving size
 */
function getServingMultiplier(servingSize: string): number {
  const match = servingSize.match(/(\d+(?:\.\d+)?)\s*(g|ml)/i);
  
  if (!match) return 1;
  
  const amount = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  
  // Convert to per-100g equivalent
  if (unit === 'g' || unit === 'ml') {
    return amount / 100;
  }
  
  return 1;
}

/**
 * Generates risk and benefit badges based on product analysis
 */
export function generateBadges(product: Product, scoreComponents: ScoreComponents): {
  risks: string[];
  benefits: string[];
} {
  const risks: string[] = [];
  const benefits: string[] = [];
  const nutrition = product.nutrition_per_100;
  
  // Risk badges
  if (nutrition.sugars_g && nutrition.sugars_g > 15) {
    risks.push('sugar_spike');
  }
  
  if (scoreComponents.additives_score < 20) {
    risks.push('additive_alert');
  }
  
  if (product.treat_class === 'occasional') {
    risks.push('treat');
  }
  
  // Benefit badges
  if (nutrition.calcium_mg && nutrition.calcium_mg > 150) {
    benefits.push('bone_support');
  }
  
  if (nutrition.iron_mg && nutrition.iron_mg > 3) {
    benefits.push('brain_support');
  }
  
  if (product.organic_flag) {
    benefits.push('organic');
  }
  
  if (nutrition.proteins_g && nutrition.proteins_g > 15) {
    benefits.push('high_protein');
  }
  
  if (nutrition.fiber_g && nutrition.fiber_g > 8) {
    benefits.push('high_fiber');
  }
  
  return { risks, benefits };
}
