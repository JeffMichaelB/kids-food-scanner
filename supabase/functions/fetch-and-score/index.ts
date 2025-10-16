import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface OpenFoodFactsProduct {
  code: string;
  product_name?: string;
  brands?: string;
  quantity?: string;
  categories_tags?: string[];
  labels_tags?: string[];
  image_url?: string;
  nutriments?: {
    energy_kcal_100g?: number;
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

interface ScoreComponents {
  nutrition_score: number;
  additives_score: number;
  organic_score: number;
  growth_shield_bonus: number;
  total_before_shield: number;
  final_score: number;
}

interface AgeBandMetrics {
  sugar_limit_pct?: number;
  sodium_limit_pct?: number;
  sat_fat_limit_pct?: number;
  positives: {
    calcium_pct?: number;
    vitamin_d_pct?: number;
    iron_pct?: number;
    fiber_pct?: number;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { barcode, locale = 'en' } = await req.json()

    if (!barcode) {
      return new Response(
        JSON.stringify({ error: 'Barcode is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get user from auth header
    const authHeader = req.headers.get('Authorization')
    let userId: string | null = null
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const { data: { user } } = await supabaseClient.auth.getUser(token)
      userId = user?.id || null
    }

    // Check quota if user is authenticated
    if (userId) {
      const quotaCheck = await checkUserQuota(supabaseClient, userId)
      if (!quotaCheck.allowed) {
        return new Response(
          JSON.stringify({ 
            error: quotaCheck.message,
            upgrade_required: true 
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    // Check if product exists in cache
    const { data: existingProduct } = await supabaseClient
      .from('products')
      .select('*')
      .eq('barcode', barcode)
      .single()

    // Check if we need to refresh from Open Food Facts
    const needsRefresh = !existingProduct || 
      !existingProduct.computed_at || 
      (new Date().getTime() - new Date(existingProduct.computed_at).getTime()) > 24 * 60 * 60 * 1000

    let productData = existingProduct

    if (needsRefresh) {
      // Fetch from Open Food Facts
      const offResponse = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`)
      const offData = await offResponse.json()

      if (offData.status === 0) {
        return new Response(
          JSON.stringify({ error: 'Product not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Normalize and score the product
      productData = await normalizeAndScoreProduct(supabaseClient, offData.product, barcode)
    }

    // Get user profile for age-band specific metrics
    let ageBandKey = '3-4y' // default
    if (userId) {
      const { data: profile } = await supabaseClient
        .from('user_profiles')
        .select('child_age_band_key')
        .eq('user_id', userId)
        .single()
      
      if (profile) {
        ageBandKey = profile.child_age_band_key
      }
    }

    // Calculate age-band specific metrics
    const ageBandMetrics = await calculateAgeBandMetrics(supabaseClient, productData, ageBandKey)

    // Get ADI insights
    const adiInsights = await getAdditiveInsights(supabaseClient, productData, ageBandKey)

    // Get safety notes
    const safetyNotes = await getSafetyNotes(supabaseClient, productData, ageBandKey)

    // Increment usage counter if user is authenticated
    if (userId) {
      await incrementUsageCounter(supabaseClient, userId, 'scans')
    }

    // Prepare response
    const response = {
      product: {
        ...productData,
        age_band_metrics: ageBandMetrics,
        adi_insights: adiInsights,
        safety_notes: safetyNotes,
      }
    }

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in fetch-and-score:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function checkUserQuota(supabaseClient: any, userId: string) {
  // Check if user has premium
  const { data: entitlement } = await supabaseClient
    .from('entitlements_cache')
    .select('value')
    .eq('user_id', userId)
    .eq('entitlement_key', 'premium')
    .single()

  if (entitlement?.value) {
    return { allowed: true }
  }

  // Check daily usage
  const today = new Date().toISOString().split('T')[0]
  const { data: usage } = await supabaseClient
    .from('usage_counters')
    .select('count')
    .eq('user_id', userId)
    .eq('date', today)
    .eq('metric', 'scans')
    .single()

  const dailyLimit = 10 // Free tier limit
  const currentUsage = usage?.count || 0

  if (currentUsage >= dailyLimit) {
    return { 
      allowed: false, 
      message: 'Daily scan limit reached. Upgrade to premium for unlimited scans!' 
    }
  }

  return { allowed: true }
}

async function normalizeAndScoreProduct(supabaseClient: any, offProduct: OpenFoodFactsProduct, barcode: string) {
  // Normalize product data
  const normalizedProduct = {
    barcode,
    name: offProduct.product_name || 'Unknown Product',
    brand: offProduct.brands || null,
    quantity: offProduct.quantity || null,
    categories: offProduct.categories_tags?.map(tag => tag.replace('en:', '')) || [],
    labels: offProduct.labels_tags?.map(tag => tag.replace('en:', '')) || [],
    images: offProduct.image_url ? [offProduct.image_url] : [],
    organic_flag: offProduct.labels_tags?.some(tag => tag.includes('organic')) || false,
    nutrition_per_100: normalizeNutrition(offProduct.nutriments),
    serving_size_ref: '100g', // Default serving size
    computed_at: new Date().toISOString(),
    source_updated_at: new Date().toISOString(),
  }

  // Calculate score
  const scoreComponents = await calculateScore(supabaseClient, normalizedProduct, offProduct)
  
  // Determine treat class
  const treatClass = determineTreatClass(normalizedProduct.categories)
  
  // Determine good/better/best (simplified for now)
  const goodBetterBest = scoreComponents.final_score >= 80 ? 'best' : 
                        scoreComponents.final_score >= 60 ? 'better' : 'good'

  const productData = {
    ...normalizedProduct,
    score_total: Math.round(scoreComponents.final_score),
    score_components: scoreComponents,
    treat_class: treatClass,
    good_better_best: goodBetterBest,
  }

  // Upsert to database
  const { data, error } = await supabaseClient
    .from('products')
    .upsert(productData, { onConflict: 'barcode' })
    .select()
    .single()

  if (error) {
    console.error('Error upserting product:', error)
    return productData
  }

  return data
}

function normalizeNutrition(nutriments: any) {
  if (!nutriments) return {}

  return {
    energy_kcal: nutriments.energy_kcal_100g,
    fat_g: nutriments.fat_100g,
    saturated_fat_g: nutriments['saturated-fat_100g'],
    carbohydrates_g: nutriments.carbohydrates_100g,
    sugars_g: nutriments.sugars_100g,
    added_sugars_g: nutriments.sugars_100g, // Approximation
    fiber_g: nutriments.fiber_100g,
    proteins_g: nutriments.proteins_100g,
    salt_g: nutriments.salt_100g,
    sodium_mg: nutriments.sodium_100g ? nutriments.sodium_100g * 1000 : 
               nutriments.salt_100g ? nutriments.salt_100g * 400 : undefined, // Convert salt to sodium
    calcium_mg: nutriments.calcium_100g,
    iron_mg: nutriments.iron_100g,
    vitamin_d_iu: nutriments['vitamin-d_100g'],
    vitamin_c_mg: nutriments['vitamin-c_100g'],
  }
}

async function calculateScore(supabaseClient: any, product: any, offProduct: OpenFoodFactsProduct): Promise<ScoreComponents> {
  let nutritionScore = 60 // Start with full nutrition score
  let additivesScore = 30 // Start with full additives score
  let organicScore = product.organic_flag ? 10 : 0

  // Nutrition penalties (simplified)
  const nutrition = product.nutrition_per_100
  if (nutrition.sugars_g && nutrition.sugars_g > 15) {
    nutritionScore -= Math.min(20, (nutrition.sugars_g - 15) * 2)
  }
  if (nutrition.sodium_mg && nutrition.sodium_mg > 400) {
    nutritionScore -= Math.min(15, (nutrition.sodium_mg - 400) / 100)
  }
  if (nutrition.saturated_fat_g && nutrition.saturated_fat_g > 5) {
    nutritionScore -= Math.min(10, (nutrition.saturated_fat_g - 5) * 2)
  }

  // Nutrition credits
  if (nutrition.proteins_g && nutrition.proteins_g > 10) {
    nutritionScore += Math.min(5, (nutrition.proteins_g - 10) / 2)
  }
  if (nutrition.fiber_g && nutrition.fiber_g > 6) {
    nutritionScore += Math.min(5, (nutrition.fiber_g - 6) / 2)
  }

  // Additives penalties
  if (offProduct.additives_tags && offProduct.additives_tags.length > 0) {
    const additiveCount = offProduct.additives_tags.length
    additivesScore -= Math.min(25, additiveCount * 3)
  }

  // Growth shield bonus (simplified)
  let growthShieldBonus = 0
  if (nutrition.calcium_mg && nutrition.calcium_mg > 100) {
    growthShieldBonus += 2
  }
  if (nutrition.vitamin_d_iu && nutrition.vitamin_d_iu > 40) {
    growthShieldBonus += 2
  }
  if (nutrition.iron_mg && nutrition.iron_mg > 2) {
    growthShieldBonus += 2
  }

  const totalBeforeShield = Math.max(0, nutritionScore) + Math.max(0, additivesScore) + organicScore
  const finalScore = Math.min(100, totalBeforeShield + growthShieldBonus)

  return {
    nutrition_score: Math.max(0, nutritionScore),
    additives_score: Math.max(0, additivesScore),
    organic_score: organicScore,
    growth_shield_bonus: growthShieldBonus,
    total_before_shield: totalBeforeShield,
    final_score: finalScore,
  }
}

function determineTreatClass(categories: string[]): string {
  const treatCategories = ['candy', 'chocolate', 'ice-cream', 'cookies', 'cakes', 'sodas']
  const hasTreatCategory = categories.some(cat => 
    treatCategories.some(treat => cat.toLowerCase().includes(treat))
  )
  return hasTreatCategory ? 'occasional' : 'regular'
}

async function calculateAgeBandMetrics(supabaseClient: any, product: any, ageBandKey: string): Promise<AgeBandMetrics> {
  // Get age band limits
  const { data: limits } = await supabaseClient
    .from('nutrient_limits_age_band')
    .select('*')
    .eq('age_band_key', ageBandKey)

  if (!limits || !product.nutrition_per_100) {
    return { positives: {} }
  }

  const nutrition = product.nutrition_per_100
  const metrics: AgeBandMetrics = { positives: {} }

  // Calculate percentages of daily limits
  for (const limit of limits) {
    if (limit.per_snack_limit && nutrition[limit.metric.replace('_', '_')]) {
      const value = nutrition[limit.metric.replace('_', '_')]
      const percentage = (value / limit.per_snack_limit) * 100

      switch (limit.metric) {
        case 'sugar_added_g':
          metrics.sugar_limit_pct = percentage
          break
        case 'sodium_mg':
          metrics.sodium_limit_pct = percentage
          break
        case 'sat_fat_g':
          metrics.sat_fat_limit_pct = percentage
          break
      }
    }

    if (limit.rda_goal && nutrition[limit.metric.replace('_', '_')]) {
      const value = nutrition[limit.metric.replace('_', '_')]
      const percentage = (value / limit.rda_goal) * 100

      switch (limit.metric) {
        case 'calcium_mg':
          metrics.positives.calcium_pct = percentage
          break
        case 'vitamin_d_iu':
          metrics.positives.vitamin_d_pct = percentage
          break
        case 'iron_mg':
          metrics.positives.iron_pct = percentage
          break
        case 'fiber_g':
          metrics.positives.fiber_pct = percentage
          break
      }
    }
  }

  return metrics
}

async function getAdditiveInsights(supabaseClient: any, product: any, ageBandKey: string) {
  // This would require parsing additives from the product
  // For now, return empty array
  return []
}

async function getSafetyNotes(supabaseClient: any, product: any, ageBandKey: string) {
  const { data: rules } = await supabaseClient
    .from('safety_rules')
    .select('*')
    .eq('age_band_key', ageBandKey)

  if (!rules) return []

  const safetyNotes = []
  for (const rule of rules) {
    if (rule.ingredient_or_label) {
      const hasIngredient = product.name?.toLowerCase().includes(rule.ingredient_or_label.toLowerCase()) ||
                           product.categories?.some((cat: string) => cat.toLowerCase().includes(rule.ingredient_or_label.toLowerCase()))
      
      if (hasIngredient) {
        safetyNotes.push({
          age_band_key: ageBandKey,
          rule_type: rule.rule_type,
          rationale: rule.rationale,
          sources: rule.sources,
        })
      }
    }
  }

  return safetyNotes
}

async function incrementUsageCounter(supabaseClient: any, userId: string, metric: string) {
  const today = new Date().toISOString().split('T')[0]
  
  const { error } = await supabaseClient
    .from('usage_counters')
    .upsert({
      user_id: userId,
      date: today,
      metric,
      count: 1,
    }, {
      onConflict: 'user_id,date,metric',
      ignoreDuplicates: false,
    })

  if (error) {
    // Try to increment existing record
    await supabaseClient.rpc('increment_usage_counter', {
      p_user_id: userId,
      p_date: today,
      p_metric: metric,
    })
  }
}
