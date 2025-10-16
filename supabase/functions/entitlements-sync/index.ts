import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const REVENUECAT_API_KEY = Deno.env.get('REVENUECAT_API_KEY')

interface RevenueCatWebhookEvent {
  event: {
    type: string;
    app_user_id: string;
    entitlements: {
      [key: string]: {
        expires_date: string | null;
        product_identifier: string;
        purchase_date: string;
      };
    };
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

    // Handle RevenueCat webhook
    if (req.method === 'POST') {
      const webhookData: RevenueCatWebhookEvent = await req.json()
      
      // Verify webhook (in production, you should verify the signature)
      if (!webhookData.event || !webhookData.event.app_user_id) {
        return new Response(
          JSON.stringify({ error: 'Invalid webhook data' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const userId = webhookData.event.app_user_id
      const entitlements = webhookData.event.entitlements || {}

      // Process entitlements
      for (const [entitlementKey, entitlementData] of Object.entries(entitlements)) {
        const isActive = !entitlementData.expires_date || 
                        new Date(entitlementData.expires_date) > new Date()

        // Update entitlements cache
        const { error } = await supabaseClient
          .from('entitlements_cache')
          .upsert({
            user_id: userId,
            entitlement_key: entitlementKey,
            value: isActive,
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id,entitlement_key'
          })

        if (error) {
          console.error('Error updating entitlement:', error)
        }
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Handle manual sync request (authenticated)
    if (req.method === 'GET') {
      const authHeader = req.headers.get('Authorization')
      if (!authHeader) {
        return new Response(
          JSON.stringify({ error: 'Authorization required' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const token = authHeader.replace('Bearer ', '')
      const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token)
      
      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: 'Invalid authorization' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      // Fetch entitlements from RevenueCat
      if (!REVENUECAT_API_KEY) {
        return new Response(
          JSON.stringify({ error: 'RevenueCat API key not configured' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      try {
        const response = await fetch(`https://api.revenuecat.com/v1/subscribers/${user.id}`, {
          headers: {
            'Authorization': `Bearer ${REVENUECAT_API_KEY}`,
            'Content-Type': 'application/json',
          },
        })

        if (!response.ok) {
          console.error('RevenueCat API error:', response.status, await response.text())
          return new Response(
            JSON.stringify({ error: 'Failed to fetch entitlements from RevenueCat' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }

        const data = await response.json()
        const entitlements = data.subscriber?.entitlements || {}

        // Update entitlements cache
        for (const [entitlementKey, entitlementData] of Object.entries(entitlements)) {
          const isActive = (entitlementData as any).expires_date === null || 
                          new Date((entitlementData as any).expires_date) > new Date()

          const { error } = await supabaseClient
            .from('entitlements_cache')
            .upsert({
              user_id: user.id,
              entitlement_key: entitlementKey,
              value: isActive,
              updated_at: new Date().toISOString(),
            }, {
              onConflict: 'user_id,entitlement_key'
            })

          if (error) {
            console.error('Error updating entitlement:', error)
          }
        }

        // If no premium entitlement found, ensure it's set to false
        if (!entitlements.premium) {
          await supabaseClient
            .from('entitlements_cache')
            .upsert({
              user_id: user.id,
              entitlement_key: 'premium',
              value: false,
              updated_at: new Date().toISOString(),
            }, {
              onConflict: 'user_id,entitlement_key'
            })
        }

        return new Response(
          JSON.stringify({ success: true, entitlements }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

      } catch (error) {
        console.error('Error syncing entitlements:', error)
        return new Response(
          JSON.stringify({ error: 'Failed to sync entitlements' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in entitlements-sync:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
