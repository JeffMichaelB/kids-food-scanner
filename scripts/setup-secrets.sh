#!/bin/bash

# Secrets Setup Script for Kids Food Scanner Edge Functions
# Sets up required environment variables for Edge Functions

set -e

echo "🔐 Setting up Edge Function Secrets..."

# Check if authenticated
if ! supabase projects list &> /dev/null; then
    echo "❌ Not authenticated with Supabase CLI"
    echo "Please run: supabase login"
    exit 1
fi

# Function to prompt for secret if not provided
prompt_for_secret() {
    local secret_name=$1
    local secret_description=$2
    
    echo ""
    echo "🔑 Setting up: $secret_name"
    echo "Description: $secret_description"
    
    # Check if secret already exists
    if supabase secrets list | grep -q "$secret_name"; then
        echo "✅ $secret_name already exists"
        read -p "Do you want to update it? (y/N): " update_secret
        if [[ ! $update_secret =~ ^[Yy]$ ]]; then
            return
        fi
    fi
    
    read -s -p "Enter $secret_name: " secret_value
    echo ""
    
    if [ -n "$secret_value" ]; then
        if supabase secrets set "$secret_name=$secret_value"; then
            echo "✅ Successfully set: $secret_name"
        else
            echo "❌ Failed to set: $secret_name"
        fi
    else
        echo "⚠️  Skipped: $secret_name (empty value)"
    fi
}

echo "This script will help you set up the required secrets for Edge Functions."
echo "You can skip any secret by pressing Enter without typing a value."
echo ""

# Required secrets
prompt_for_secret "OPENAI_API_KEY" "OpenAI API key for expert summaries and product analysis"
prompt_for_secret "REVENUECAT_API_KEY" "RevenueCat API key for premium subscription management (optional)"

echo ""
echo "🎉 Secrets setup complete!"
echo ""
echo "📋 Current secrets:"
supabase secrets list

echo ""
echo "💡 Tips:"
echo "- OpenAI API key is required for expert summaries"
echo "- RevenueCat API key is optional but needed for premium features"
echo "- You can update secrets anytime by running this script again"
echo "- Never commit actual API keys to version control"
