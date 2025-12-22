#!/bin/bash

# Script për të ndalur Docker setup

echo "🛑 Stopping Pastro.com Docker setup..."
echo ""

docker-compose down

echo "✅ Services stopped!"
echo ""
echo "💡 Nëse dëshiron të fshish edhe volumes (database data):"
echo "   docker-compose down -v"
echo ""

