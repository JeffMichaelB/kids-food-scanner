import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface Alternative {
  product_id: string;
  name: string;
  brand?: string;
  score_total: number;
  metric_deltas: {
    sugar_improvement?: string;
    sodium_improvement?: string;
    additive_improvement?: string;
    [key: string]: string | undefined;
  };
  barcode: string;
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

    const { product_id } = await req.json()

    if (!product_id) {
      return new Response(
        JSON.stringify({ error: 'Product ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if user has premium access
    const authHeader = req.headers.get('Authorization')
    let isPremium = false
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const { data: { user } } = await supabaseClient.auth.getUser(token)
      
      if (user) {
        const { data: entitlement } = await supabaseClient
          .from('entitlements_cache')
          .select('value')
          .eq('user_id', user.id)
          .eq('entitlement_key', 'premium')
          .single()
        
        isPremium = entitlement?.value || false
      }
    }

    // Check cache first
    const { data: cachedAlternatives } = await supabaseClient
      .from('alternatives_cache')
      .select('alternatives, updated_at')
      .eq('product_id', product_id)
      .single()

    // Use cache if it's less than 24 hours old
    if (cachedAlternatives && 
        (new Date().getTime() - new Date(cachedAlternatives.updated_at).getTime()) < 24 * 60 * 60 * 1000) {
      const alternatives = cachedAlternatives.alternatives as Alternative[]
      const limitedAlternatives = isPremium ? alternatives : alternatives.slice(0, 1)
      
      return new Response(
        JSON.stringify({ alternatives: limitedAlternatives }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get the original product
    const { data: originalProduct, error: productError } = await supabaseClient
      .from('products')
      .select('*')
      .eq('id', product_id)
      .single()

    if (productError || !originalProduct) {
      return new Response(
        JSON.stringify({ error: 'Product not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Find alternatives
    const alternatives = await findAlternatives(supabaseClient, originalProduct)

    // Cache the results
    const { error: cacheError } = await supabaseClient
      .from('alternatives_cache')
      .upsert({
        product_id,
        alternatives,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'product_id'
      })

    if (cacheError) {
      console.error('Error caching alternatives:', cacheError)
    }

    // Limit results based on premium status
    const limitedAlternatives = isPremium ? alternatives : alternatives.slice(0, 1)

    return new Response(
      JSON.stringify({ alternatives: limitedAlternatives }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in find-alternatives:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function findAlternatives(supabaseClient: any, originalProduct: any): Promise<Alternative[]> {
  const originalScore = originalProduct.score_total || 0
  const originalNutrition = originalProduct.nutrition_per_100 || {}
  const originalCategories = originalProduct.categories || []

  // Build query to find similar products with better scores
  let query = supabaseClient
    .from('products')
    .select('id, barcode, name, brand, score_total, nutrition_per_100, categories')
    .neq('id', originalProduct.id)
    .gt('score_total', originalScore)
    .not('score_total', 'is', null)
    .order('score_total', { ascending: false })
    .limit(10)

  // Try to find products in similar categories
  if (originalCategories.length > 0) {
    query = query.overlaps('categories', originalCategories)
  }

  const { data: similarProducts, error } = await query

  if (error) {
    console.error('Error finding alternatives:', error)
    return []
  }

  if (!similarProducts || similarProducts.length === 0) {
    // Fallback: find any products with better scores
    const { data: fallbackProducts } = await supabaseClient
      .from('products')
      .select('id, barcode, name, brand, score_total, nutrition_per_100, categories')
      .neq('id', originalProduct.id)
      .gt('score_total', originalScore)
      .not('score_total', 'is', null)
      .order('score_total', { ascending: false })
      .limit(5)

    if (!fallbackProducts) return []
    
    return fallbackProducts.map((product: any) => ({
      product_id: product.id,
      name: product.name,
      brand: product.brand,
      score_total: product.score_total,
      barcode: product.barcode,
      metric_deltas: calculateMetricDeltas(originalNutrition, product.nutrition_per_100 || {}),
    }))
  }

  // Calculate metric improvements for each alternative
  const alternatives: Alternative[] = similarProducts.map((product: any) => ({
    product_id: product.id,
    name: product.name,
    brand: product.brand,
    score_total: product.score_total,
    barcode: product.barcode,
    metric_deltas: calculateMetricDeltas(originalNutrition, product.nutrition_per_100 || {}),
  }))

  // Sort by score improvement and relevance
  alternatives.sort((a, b) => {
    const scoreImprovementA = a.score_total - originalScore
    const scoreImprovementB = b.score_total - originalScore
    return scoreImprovementB - scoreImprovementA
  })

  return alternatives.slice(0, 5) // Return top 5 alternatives
}

function calculateMetricDeltas(originalNutrition: any, alternativeNutrition: any) {
  const deltas: { [key: string]: string } = {}

  // Sugar improvement
  const originalSugar = originalNutrition.sugars_g || originalNutrition.added_sugars_g || 0
  const alternativeSugar = alternativeNutrition.sugars_g || alternativeNutrition.added_sugars_g || 0
  
  if (originalSugar > 0 && alternativeSugar < originalSugar) {
    const improvement = Math.round(((originalSugar - alternativeSugar) / originalSugar) * 100)
    if (improvement >= 10) {
      deltas.sugar_improvement = `-${improvement}% sugar`
    }
  }

  // Sodium improvement
  const originalSodium = originalNutrition.sodium_mg || 0
  const alternativeSodium = alternativeNutrition.sodium_mg || 0
  
  if (originalSodium > 0 && alternativeSodium < originalSodium) {
    const improvement = Math.round(((originalSodium - alternativeSodium) / originalSodium) * 100)
    if (improvement >= 10) {
      deltas.sodium_improvement = `-${improvement}% sodium`
    }
  }

  // Saturated fat improvement
  const originalSatFat = originalNutrition.saturated_fat_g || 0
  const alternativeSatFat = alternativeNutrition.saturated_fat_g || 0
  
  if (originalSatFat > 0 && alternativeSatFat < originalSatFat) {
    const improvement = Math.round(((originalSatFat - alternativeSatFat) / originalSatFat) * 100)
    if (improvement >= 15) {
      deltas.sat_fat_improvement = `-${improvement}% sat fat`
    }
  }

  // Protein improvement
  const originalProtein = originalNutrition.proteins_g || 0
  const alternativeProtein = alternativeNutrition.proteins_g || 0
  
  if (alternativeProtein > originalProtein) {
    const improvement = Math.round(((alternativeProtein - originalProtein) / Math.max(originalProtein, 1)) * 100)
    if (improvement >= 20) {
      deltas.protein_improvement = `+${improvement}% protein`
    }
  }

  // Fiber improvement
  const originalFiber = originalNutrition.fiber_g || 0
  const alternativeFiber = alternativeNutrition.fiber_g || 0
  
  if (alternativeFiber > originalFiber) {
    const improvement = Math.round(((alternativeFiber - originalFiber) / Math.max(originalFiber, 1)) * 100)
    if (improvement >= 25) {
      deltas.fiber_improvement = `+${improvement}% fiber`
    }
  }

  // If no specific improvements, add a general improvement note
  if (Object.keys(deltas).length === 0) {
    deltas.general_improvement = 'Better overall nutrition'
  }

  return deltas
}
