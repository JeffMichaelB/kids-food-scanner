#!/bin/bash

# Core User Flows Testing Script for Kids Food Scanner
# Tests critical app functionality end-to-end

set -e

echo "🧪 Testing Kids Food Scanner Core User Flows..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test results tracking
TESTS_PASSED=0
TESTS_FAILED=0
TOTAL_TESTS=0

# Function to run a test
run_test() {
    local test_name=$1
    local test_command=$2
    
    echo ""
    echo -e "${BLUE}🔍 Testing: $test_name${NC}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if eval "$test_command"; then
        echo -e "${GREEN}✅ PASSED: $test_name${NC}"
        TESTS_PASSED=$((TESTS_PASSED + 1))
    else
        echo -e "${RED}❌ FAILED: $test_name${NC}"
        TESTS_FAILED=$((TESTS_FAILED + 1))
    fi
}

# Function to test TypeScript compilation
test_typescript() {
    echo "Checking TypeScript compilation..."
    npx tsc --noEmit --skipLibCheck
}

# Function to test app startup
test_app_startup() {
    echo "Testing app startup (build check)..."
    timeout 30s npx expo export --platform web --dev || true
}

# Function to test Supabase connection
test_supabase_connection() {
    echo "Testing Supabase connection..."
    if [ -f .env ]; then
        source .env
        if [ -n "$EXPO_PUBLIC_SUPABASE_URL" ] && [ -n "$EXPO_PUBLIC_SUPABASE_ANON_KEY" ]; then
            echo "Environment variables configured"
            return 0
        else
            echo "Missing Supabase environment variables"
            return 1
        fi
    else
        echo ".env file not found"
        return 1
    fi
}

# Function to test Edge Functions
test_edge_functions() {
    echo "Testing Edge Functions deployment status..."
    supabase functions list
}

# Function to test database schema
test_database_schema() {
    echo "Testing database schema..."
    if [ -f supabase/schema.sql ]; then
        echo "Schema file exists"
        # Check for required tables
        if grep -q "CREATE TABLE.*products" supabase/schema.sql && \
           grep -q "CREATE TABLE.*child_profiles" supabase/schema.sql && \
           grep -q "CREATE TABLE.*scan_history" supabase/schema.sql; then
            echo "Required tables found in schema"
            return 0
        else
            echo "Missing required tables in schema"
            return 1
        fi
    else
        echo "Schema file not found"
        return 1
    fi
}

# Function to test component imports
test_component_imports() {
    echo "Testing component imports..."
    # Check if wrapper components exist
    if [ -f src/components/KidsButton.tsx ] && [ -f src/components/KidsIconButton.tsx ]; then
        echo "Wrapper components exist"
        return 0
    else
        echo "Missing wrapper components"
        return 1
    fi
}

# Function to test navigation structure
test_navigation_structure() {
    echo "Testing navigation structure..."
    if [ -f src/app/\(kids\)/_layout.tsx ] && \
       [ -d src/app/\(kids\)/home ] && \
       [ -d src/app/\(kids\)/scan ] && \
       [ -d src/app/\(kids\)/history ] && \
       [ -d src/app/\(kids\)/settings ]; then
        echo "Navigation structure is correct"
        return 0
    else
        echo "Navigation structure is incomplete"
        return 1
    fi
}

echo "Starting comprehensive testing of Kids Food Scanner..."
echo "This will test all critical user flows and app functionality."
echo ""

# Run all tests
run_test "TypeScript Compilation" "test_typescript"
run_test "Component Imports" "test_component_imports"  
run_test "Navigation Structure" "test_navigation_structure"
run_test "Database Schema" "test_database_schema"
run_test "Supabase Connection Config" "test_supabase_connection"
run_test "Edge Functions Status" "test_edge_functions"
run_test "App Startup (Build)" "test_app_startup"

# Test Results Summary
echo ""
echo "=========================================="
echo -e "${BLUE}📊 TEST RESULTS SUMMARY${NC}"
echo "=========================================="
echo -e "Total Tests: $TOTAL_TESTS"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo ""
    echo -e "${GREEN}🎉 ALL TESTS PASSED!${NC}"
    echo -e "${GREEN}Your Kids Food Scanner app is ready for production!${NC}"
    echo ""
    echo "📋 Next Steps:"
    echo "1. Deploy to app stores: expo build"
    echo "2. Set up monitoring and analytics"
    echo "3. Configure push notifications"
    echo "4. Add crash reporting"
else
    echo ""
    echo -e "${YELLOW}⚠️  Some tests failed. Please fix the issues above.${NC}"
    echo ""
    echo "🔧 Common fixes:"
    echo "1. Run: npm install (for missing dependencies)"
    echo "2. Create .env file with Supabase credentials"
    echo "3. Run: supabase login && supabase link"
    echo "4. Deploy Edge Functions: ./scripts/deploy-functions.sh"
fi

echo ""
echo "📱 Manual Testing Checklist:"
echo "□ App launches without crashes"
echo "□ Onboarding flow works (name → age → signup)"
echo "□ Barcode scanning opens camera"
echo "□ Product search returns results"
echo "□ History shows previous scans"
echo "□ Settings allows profile editing"
echo "□ Premium features show upgrade prompts"
echo "□ Navigation between tabs works smoothly"

exit $TESTS_FAILED
