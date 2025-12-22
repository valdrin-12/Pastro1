#!/bin/bash

# Script për të startuar Docker setup

echo "🐳 Starting Pastro.com Docker setup..."
echo ""

# Kontrollo nëse Docker është i instaluar
if ! command -v docker &> /dev/null; then
    echo "❌ Docker nuk është i instaluar!"
    echo "   Shkarko nga: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Kontrollo nëse Docker po funksionon
if ! docker info &> /dev/null; then
    echo "❌ Docker nuk po funksionon!"
    echo "   Start Docker Desktop dhe provo përsëri"
    exit 1
fi

# Kontrollo nëse .env ekziston
if [ ! -f .env ]; then
    echo "⚠️  .env file nuk ekziston"
    echo "   Krijo .env file nga env.example"
    read -p "   A dëshiron të vazhdosh pa .env? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Start services
echo "📦 Starting services..."
docker-compose up -d

# Prit që postgres të jetë gati
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Kontrollo nëse postgres është healthy
until docker-compose exec -T postgres pg_isready -U pastro_user -d pastro_db &> /dev/null; do
    echo "   Waiting for PostgreSQL..."
    sleep 2
done

echo "✅ PostgreSQL is ready!"
echo ""

# Push Prisma schema
echo "📊 Pushing Prisma schema..."
docker-compose exec -T app npx prisma db push

echo ""
echo "✅ Setup complete!"
echo ""
echo "🌐 Aplikacioni është në: http://localhost:3000"
echo "🗄️  Database është në: localhost:5432"
echo ""
echo "📋 Komanda të dobishme:"
echo "   docker-compose logs -f    # Shiko logs"
echo "   docker-compose down       # Stop services"
echo "   docker-compose ps         # Shiko status"
echo ""

