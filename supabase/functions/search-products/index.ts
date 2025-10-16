import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    const { query, category, brand, limit = 20, page = 1 } = await req.json()

    if (!query || query.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: 'Search query must be at least 2 characters' }),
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

    // Premium feature gate
    if (!isPremium) {
      return new Response(
        JSON.stringify({ 
          error: 'Premium subscription required for product search',
          upgrade_required: true 
        }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Build search query
    let searchQuery = supabaseClient
      .from('products')
      .select('id, barcode, name, brand, quantity, categories, labels, images, organic_flag, score_total, treat_class, good_better_best')
      .not('score_total', 'is', null)

    // Text search using full-text search or ILIKE
    const searchTerm = query.trim().toLowerCase()
    searchQuery = searchQuery.or(`name.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%`)

    // Category filter
    if (category) {
      searchQuery = searchQuery.contains('categories', [category])
    }

    // Brand filter
    if (brand) {
      searchQuery = searchQuery.ilike('brand', `%${brand}%`)
    }

    // Pagination
    const offset = (page - 1) * limit
    searchQuery = searchQuery
      .order('score_total', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data: products, error, count } = await searchQuery

    if (error) {
      console.error('Search error:', error)
      return new Response(
        JSON.stringify({ error: 'Search failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get total count for pagination (separate query for performance)
    let totalCount = 0
    if (page === 1) {
      let countQuery = supabaseClient
        .from('products')
        .select('id', { count: 'exact', head: true })
        .not('score_total', 'is', null)
        .or(`name.ilike.%${searchTerm}%,brand.ilike.%${searchTerm}%`)

      if (category) {
        countQuery = countQuery.contains('categories', [category])
      }

      if (brand) {
        countQuery = countQuery.ilike('brand', `%${brand}%`)
      }

      const { count: searchCount } = await countQuery
      totalCount = searchCount || 0
    }

    return new Response(
      JSON.stringify({
        products: products || [],
        total: totalCount,
        page,
        limit,
        has_more: (products?.length || 0) === limit,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in search-products:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
