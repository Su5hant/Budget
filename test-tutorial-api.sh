#!/bin/bash

# Tutorial Backend API Test Script
echo "🔍 Testing Tutorial Backend API..."
echo ""

API_BASE="http://localhost:8000"
TOKEN=""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local description=$3
    
    echo -n "Testing $description... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "%{http_code}" -H "Authorization: Bearer $TOKEN" "$API_BASE$endpoint" 2>/dev/null)
    else
        response=$(curl -s -w "%{http_code}" -X "$method" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" "$API_BASE$endpoint" 2>/dev/null)
    fi
    
    http_code="${response: -3}"
    
    if [ "$http_code" = "200" ]; then
        echo -e "${GREEN}✅ Success${NC}"
    elif [ "$http_code" = "401" ]; then
        echo -e "${YELLOW}⚠️  Unauthorized (need valid token)${NC}"
    elif [ "$http_code" = "404" ]; then
        echo -e "${RED}❌ Not Found${NC}"
    else
        echo -e "${RED}❌ Error ($http_code)${NC}"
    fi
}

# Test if backend is running
echo "🚀 Checking if backend is running..."
response=$(curl -s -w "%{http_code}" "$API_BASE/" 2>/dev/null)
http_code="${response: -3}"

if [ "$http_code" = "200" ] || [ "$http_code" = "404" ]; then
    echo -e "${GREEN}✅ Backend is running at $API_BASE${NC}"
else
    echo -e "${RED}❌ Backend is not running at $API_BASE${NC}"
    echo "Please start your backend server first."
    exit 1
fi

echo ""
echo "📋 Testing Tutorial API Endpoints..."
echo ""

# Test tutorial endpoints
test_endpoint "GET" "/tutorial/overview" "Tutorial Overview"
test_endpoint "GET" "/tutorial/steps" "Tutorial Steps"
test_endpoint "GET" "/tutorial/game-data" "Game Data"
test_endpoint "POST" "/tutorial/skip" "Skip Tutorial"
test_endpoint "POST" "/tutorial/reset" "Reset Tutorial"

echo ""
echo "📝 Notes:"
echo "- ⚠️  Unauthorized responses are expected if you need authentication"
echo "- ❌ Not Found means the endpoint is not implemented"
echo "- ✅ Success means the endpoint exists and responds"
echo ""
echo "💡 To test with authentication:"
echo "1. Get a valid token from your login endpoint"
echo "2. Run: TOKEN='your-token-here' $0"
echo ""
echo "🔗 For detailed testing, visit: http://localhost:3000/tutorial-api-test"