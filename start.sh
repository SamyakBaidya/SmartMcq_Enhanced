#!/bin/bash

echo "🎓 SmartMCQ - Howard University AI Platform"
echo "============================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  No .env file found!"
    echo "📝 Creating .env from template..."
    cp .env.example .env
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and add your GEMINI_API_KEY!"
    echo "Get your key from: https://makersuite.google.com/app/apikey"
    echo ""
    read -p "Press ENTER after you've added your API key to .env..."
fi

echo "🐳 Starting Docker containers..."
echo ""

# Stop any existing containers
docker-compose down

# Start everything
docker-compose up --build -d

echo ""
echo "✅ All services starting!"
echo ""
echo "📊 Service Status:"
echo "=================="
sleep 5

docker-compose ps

echo ""
echo "🌐 Access Points:"
echo "================="
echo "📱 Frontend:      http://localhost:8000/frontend/index.html"
echo "🔌 API Gateway:   http://localhost:8000"
echo "🤖 AI Service:    http://localhost:8007"
echo "📚 API Docs:      http://localhost:8000/docs"
echo ""
echo "📝 View Logs:"
echo "============"
echo "All logs:         docker-compose logs -f"
echo "AI Service:       docker-compose logs -f aiservice"
echo "Scraper:          docker-compose logs -f scraperworker"
echo ""
echo "🛑 Stop Services:"
echo "================"
echo "docker-compose down"
echo ""
echo "🎉 SmartMCQ is ready! Open http://localhost:8000/frontend/index.html"
echo ""
