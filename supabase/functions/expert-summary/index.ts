import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { product_id, age_band_key, locale = 'en' } = await req.json()

    if (!product_id || !age_band_key) {
      return new Response(
        JSON.stringify({ error: 'Product ID and age band are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if summary already exists and is recent
    const { data: existingSummary } = await supabaseClient
      .from('expert_summaries')
      .select('*')
      .eq('product_id', product_id)
      .eq('age_band_key', age_band_key)
      .eq('locale', locale)
      .single()

    // Use cached summary if it's less than 7 days old
    if (existingSummary && 
        (new Date().getTime() - new Date(existingSummary.updated_at).getTime()) < 7 * 24 * 60 * 60 * 1000) {
      return new Response(
        JSON.stringify({
          excerpt_short: existingSummary.excerpt_short,
          summary_full: existingSummary.summary_full,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get product details
    const { data: product, error: productError } = await supabaseClient
      .from('products')
      .select('*')
      .eq('id', product_id)
      .single()

    if (productError || !product) {
      return new Response(
        JSON.stringify({ error: 'Product not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get age band info
    const { data: ageBand } = await supabaseClient
      .from('age_bands')
      .select('*')
      .eq('key', age_band_key)
      .single()

    // Get nutrient limits for this age band
    const { data: nutrientLimits } = await supabaseClient
      .from('nutrient_limits_age_band')
      .select('*')
      .eq('age_band_key', age_band_key)

    // Get additives information
    const { data: additives } = await supabaseClient
      .from('additives_reference')
      .select('*')

    // Get content templates for context
    const { data: templates } = await supabaseClient
      .from('content_templates')
      .select('*')

    // Generate summary using OpenAI
    const summary = await generateExpertSummary(
      product,
      ageBand,
      nutrientLimits,
      additives,
      templates
    )

    // Cache the summary
    const { error: upsertError } = await supabaseClient
      .from('expert_summaries')
      .upsert({
        product_id,
        age_band_key,
        locale,
        excerpt_short: summary.excerpt_short,
        summary_full: summary.summary_full,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'product_id,age_band_key,locale'
      })

    if (upsertError) {
      console.error('Error caching summary:', upsertError)
    }

    return new Response(
      JSON.stringify(summary),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in expert-summary:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function generateExpertSummary(
  product: any,
  ageBand: any,
  nutrientLimits: any[],
  additives: any[],
  templates: any[]
) {
  if (!OPENAI_API_KEY) {
    // Fallback summary if OpenAI is not configured
    return generateFallbackSummary(product, ageBand)
  }

  const nutrition = product.nutrition_per_100 || {}
  const scoreComponents = product.score_components || {}

  // Build context for the prompt
  const context = {
    productName: product.name,
    brand: product.brand,
    score: product.score_total,
    ageBandLabel: ageBand?.label || 'child',
    ageBandKey: ageBand?.key,
    treatClass: product.treat_class,
    organicFlag: product.organic_flag,
    nutrition,
    scoreComponents,
    categories: product.categories || [],
  }

  // Calculate age-specific metrics
  const ageMetrics = calculateAgeSpecificMetrics(nutrition, nutrientLimits)

  const prompt = `You are a pediatric nutrition expert providing guidance to parents about food choices for their child. 

Product: ${context.productName} ${context.brand ? `by ${context.brand}` : ''}
Child Age: ${context.ageBandLabel}
Overall Score: ${context.score}/100
${context.treatClass === 'occasional' ? 'This is classified as an occasional treat.' : ''}
${context.organicFlag ? 'This product is organic.' : ''}

Nutrition per 100g:
${Object.entries(nutrition).map(([key, value]) => `- ${key}: ${value}`).join('\n')}

Age-specific analysis:
${ageMetrics.map(metric => `- ${metric}`).join('\n')}

Please provide:
1. A short excerpt (2-3 sentences) explaining why this product is or isn't a good choice for this child
2. A detailed summary (4-6 sentences) that includes:
   - Key nutritional highlights or concerns
   - Age-appropriate context (serving sizes, daily limits)
   - Any additives or safety considerations
   - Balanced perspective (not overly alarmist)
   - Practical guidance for parents

Use simple, parent-friendly language. Avoid technical jargon. Be encouraging while being honest about any concerns.

Format your response as JSON:
{
  "excerpt_short": "Brief 2-3 sentence summary",
  "summary_full": "Detailed 4-6 sentence analysis"
}`

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful pediatric nutrition expert who provides balanced, evidence-based guidance to parents about food choices for their children.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    const data = await response.json()
    
    if (data.choices && data.choices[0] && data.choices[0].message) {
      try {
        const summary = JSON.parse(data.choices[0].message.content)
        return {
          excerpt_short: summary.excerpt_short || generateFallbackSummary(product, ageBand).excerpt_short,
          summary_full: summary.summary_full || generateFallbackSummary(product, ageBand).summary_full,
        }
      } catch (parseError) {
        console.error('Error parsing OpenAI response:', parseError)
        return generateFallbackSummary(product, ageBand)
      }
    }
    
    return generateFallbackSummary(product, ageBand)
  } catch (error) {
    console.error('Error calling OpenAI:', error)
    return generateFallbackSummary(product, ageBand)
  }
}

function calculateAgeSpecificMetrics(nutrition: any, nutrientLimits: any[]) {
  const metrics = []
  
  for (const limit of nutrientLimits || []) {
    const nutritionKey = limit.metric.replace('_', '_')
    const value = nutrition[nutritionKey]
    
    if (value && limit.per_snack_limit) {
      const percentage = Math.round((value / limit.per_snack_limit) * 100)
      if (percentage > 50) {
        metrics.push(`High ${limit.metric.replace('_', ' ')}: ${percentage}% of recommended daily limit`)
      }
    }
    
    if (value && limit.rda_goal) {
      const percentage = Math.round((value / limit.rda_goal) * 100)
      if (percentage > 20) {
        metrics.push(`Good source of ${limit.metric.replace('_', ' ')}: ${percentage}% of daily goal`)
      }
    }
  }
  
  return metrics
}

function generateFallbackSummary(product: any, ageBand: any) {
  const score = product.score_total || 0
  const ageBandLabel = ageBand?.label || 'your child'
  const treatClass = product.treat_class
  
  let excerpt_short = ''
  let summary_full = ''
  
  if (score >= 80) {
    excerpt_short = `This is an excellent choice for ${ageBandLabel}. The product scores highly for nutrition and has minimal concerns.`
    summary_full = `${product.name} is a great option for ${ageBandLabel}. It provides good nutritional value with a high score of ${score}/100. ${product.organic_flag ? 'Being organic adds to its appeal. ' : ''}This product can be enjoyed regularly as part of a balanced diet. The nutritional profile supports healthy growth and development.`
  } else if (score >= 60) {
    excerpt_short = `This is a decent choice for ${ageBandLabel}, though there are some nutritional considerations to keep in mind.`
    summary_full = `${product.name} scores ${score}/100, making it a reasonable choice for ${ageBandLabel}. While it has some positive nutritional aspects, there may be areas for improvement such as sugar or sodium content. ${treatClass === 'occasional' ? 'As an occasional treat, it can be enjoyed in moderation. ' : ''}Consider balancing this with other nutrient-dense foods throughout the day.`
  } else {
    excerpt_short = `This product has some nutritional concerns for ${ageBandLabel} and is best enjoyed occasionally.`
    summary_full = `${product.name} scores ${score}/100, indicating some nutritional challenges for ${ageBandLabel}. This might be due to high sugar, sodium, or additives. ${treatClass === 'occasional' ? 'As a treat food, it\'s fine for special occasions but shouldn\'t be a regular choice. ' : ''}When choosing this product, consider pairing it with healthier options and being mindful of portion sizes.`
  }
  
  return { excerpt_short, summary_full }
}
