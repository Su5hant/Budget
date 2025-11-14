# Tutorial Backend API Test Script (PowerShell)
Write-Host "🔍 Testing Tutorial Backend API..." -ForegroundColor Cyan
Write-Host ""

$apiBase = "http://localhost:8000"
$token = $env:TOKEN

# Function to test endpoint
function Test-Endpoint {
    param(
        [string]$Method,
        [string]$Endpoint,
        [string]$Description
    )
    
    Write-Host "Testing $Description... " -NoNewline
    
    try {
        $headers = @{}
        if ($token) {
            $headers["Authorization"] = "Bearer $token"
        }
        
        $url = "$apiBase$Endpoint"
        
        if ($Method -eq "GET") {
            $response = Invoke-WebRequest -Uri $url -Method $Method -Headers $headers -ErrorAction SilentlyContinue
        } else {
            $headers["Content-Type"] = "application/json"
            $response = Invoke-WebRequest -Uri $url -Method $Method -Headers $headers -Body "{}" -ErrorAction SilentlyContinue
        }
        
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Success" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Status: $($response.StatusCode)" -ForegroundColor Yellow
        }
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq 401) {
            Write-Host "⚠️  Unauthorized (need valid token)" -ForegroundColor Yellow
        } elseif ($statusCode -eq 404) {
            Write-Host "❌ Not Found" -ForegroundColor Red
        } else {
            Write-Host "❌ Error ($statusCode)" -ForegroundColor Red
        }
    }
}

# Test if backend is running
Write-Host "🚀 Checking if backend is running..."
try {
    $response = Invoke-WebRequest -Uri "$apiBase/" -ErrorAction SilentlyContinue
    Write-Host "✅ Backend is running at $apiBase" -ForegroundColor Green
}
catch {
    Write-Host "❌ Backend is not running at $apiBase" -ForegroundColor Red
    Write-Host "Please start your backend server first."
    exit 1
}

Write-Host ""
Write-Host "📋 Testing Tutorial API Endpoints..."
Write-Host ""

# Test tutorial endpoints
Test-Endpoint -Method "GET" -Endpoint "/tutorial/overview" -Description "Tutorial Overview"
Test-Endpoint -Method "GET" -Endpoint "/tutorial/steps" -Description "Tutorial Steps"
Test-Endpoint -Method "GET" -Endpoint "/tutorial/game-data" -Description "Game Data"
Test-Endpoint -Method "POST" -Endpoint "/tutorial/skip" -Description "Skip Tutorial"
Test-Endpoint -Method "POST" -Endpoint "/tutorial/reset" -Description "Reset Tutorial"

Write-Host ""
Write-Host "📝 Notes:" -ForegroundColor Cyan
Write-Host "- ⚠️  Unauthorized responses are expected if you need authentication"
Write-Host "- ❌ Not Found means the endpoint is not implemented"
Write-Host "- ✅ Success means the endpoint exists and responds"
Write-Host ""
Write-Host "💡 To test with authentication:" -ForegroundColor Yellow
Write-Host "1. Get a valid token from your login endpoint"
Write-Host "2. Run: `$env:TOKEN='your-token-here'; .\test-tutorial-api.ps1"
Write-Host ""
Write-Host "🔗 For detailed testing, visit: http://localhost:3000/tutorial-api-test" -ForegroundColor Green