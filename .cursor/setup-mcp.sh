#!/bin/bash

# MCP Setup Script for Cursor AI Agent + Supabase Integration
# Run this script to configure MCP integration

set -e

echo "🤖 Setting up MCP Integration for Cursor AI Agent..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Installing..."
    npm install -g supabase
else
    echo "✅ Supabase CLI found"
fi

# Check if user is logged in to Supabase
if ! supabase projects list &> /dev/null; then
    echo "🔑 Please authenticate with Supabase CLI:"
    echo "Run: supabase login"
    echo "Then re-run this script"
    exit 1
else
    echo "✅ Supabase CLI authenticated"
fi

# Make MCP server executable
chmod +x .cursor/supabase-mcp-server.js

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your actual Supabase credentials"
else
    echo "✅ .env file exists"
fi

# Check if project is linked
if [ ! -f .supabase/config.toml ]; then
    echo "🔗 Supabase project not linked. Please run:"
    echo "supabase link --project-ref YOUR_PROJECT_REF"
else
    echo "✅ Supabase project linked"
fi

# Test MCP server
echo "🧪 Testing MCP server..."
if node .cursor/supabase-mcp-server.js status; then
    echo "✅ MCP server working correctly"
else
    echo "⚠️  MCP server test failed - check your Supabase configuration"
fi

echo ""
echo "🎉 MCP Integration Setup Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Edit .env file with your Supabase credentials"
echo "2. Link your Supabase project: supabase link --project-ref YOUR_REF"
echo "3. Deploy Edge Functions: supabase functions deploy fetch-and-score"
echo "4. Set secrets: supabase secrets set OPENAI_API_KEY=your_key"
echo ""
echo "🤖 Cursor AI Agent can now:"
echo "- Execute Supabase CLI commands"
echo "- Manage database migrations"
echo "- Deploy Edge Functions"
echo "- Manage secrets"
echo "- Inspect database schema"
echo ""
echo "💡 Use natural language in Cursor to interact with Supabase:"
echo "   'Create a new migration for adding user preferences'"
echo "   'Deploy the fetch-and-score function'"
echo "   'Check database status'"
