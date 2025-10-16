#!/bin/bash

# Edge Functions Deployment Script for Kids Food Scanner
# Deploys all Supabase Edge Functions with proper error handling

set -e

echo "🚀 Deploying Kids Food Scanner Edge Functions..."

# Check if Supabase CLI is authenticated
if ! supabase projects list &> /dev/null; then
    echo "❌ Not authenticated with Supabase CLI"
    echo "Please run: supabase login"
    exit 1
fi

# Check if project is linked
if [ ! -f .supabase/config.toml ]; then
    echo "❌ Supabase project not linked"
    echo "Please run: supabase link --project-ref YOUR_PROJECT_REF"
    exit 1
fi

echo "✅ Supabase CLI authenticated and project linked"

# Function deployment order (dependencies first)
FUNCTIONS=(
    "fetch-and-score"
    "expert-summary"
    "find-alternatives" 
    "search-products"
    "entitlements-sync"
)

# Deploy each function
for func in "${FUNCTIONS[@]}"; do
    echo ""
    echo "📦 Deploying function: $func"
    
    if supabase functions deploy "$func" --no-verify-jwt; then
        echo "✅ Successfully deployed: $func"
    else
        echo "❌ Failed to deploy: $func"
        echo "Check function logs for details"
        exit 1
    fi
done

echo ""
echo "🎉 All Edge Functions deployed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Set required secrets:"
echo "   supabase secrets set OPENAI_API_KEY=your_openai_key"
echo "   supabase secrets set REVENUECAT_API_KEY=your_revenuecat_key"
echo ""
echo "2. Test functions:"
echo "   supabase functions logs fetch-and-score"
echo ""
echo "3. Update your .env file with function URLs if needed"

# List deployed functions
echo ""
echo "📋 Deployed Functions:"
supabase functions list
