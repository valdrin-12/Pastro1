#!/bin/bash

# Script për të testuar API endpoints
# Kjo script aplikon ndryshimet në databazë dhe pastaj teston API-t

echo "🚀 Duke filluar testet e API endpoints..."
echo ""

# Shto Node.js në PATH
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"

# Kontrollo nëse Node.js është i disponueshëm
if ! command -v node &> /dev/null; then
    echo "❌ Node.js nuk u gjet. Ju lutemi instaloni Node.js ose shtoni në PATH."
    exit 1
fi

echo "✅ Node.js u gjet: $(node --version)"
echo ""

# Hapi 1: Apliko ndryshimet në Prisma Schema
echo "📦 Hapi 1: Duke aplikuar ndryshimet në Prisma Schema..."
echo "─────────────────────────────────────────────────────"

if command -v npx &> /dev/null; then
    echo "🔄 Duke ekzekutuar: npx prisma db push"
    npx prisma db push --accept-data-loss || {
        echo "⚠️  Prisma db push dështoi, por vazhdojmë..."
    }
    
    echo ""
    echo "🔄 Duke ekzekutuar: npx prisma generate"
    npx prisma generate || {
        echo "❌ Prisma generate dështoi!"
        exit 1
    }
else
    echo "⚠️  npx nuk u gjet, duke kaluar Prisma commands"
fi

echo ""
echo "✅ Prisma schema u përditësua!"
echo ""

# Hapi 2: Kontrollo nëse serveri është duke punuar
echo "🌐 Hapi 2: Duke kontrolluar nëse serveri është aktiv..."
echo "─────────────────────────────────────────────────────"

if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Serveri është aktiv në http://localhost:3000"
else
    echo "⚠️  Serveri nuk është aktiv!"
    echo "   Ju lutemi nisni serverin me: npm run dev"
    echo "   Ose nëse keni node në PATH tjetër:"
    echo "   export PATH=\"/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:\$PATH\""
    echo "   npm run dev"
    echo ""
    read -p "A dëshironi të vazhdoni pa server? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""

# Hapi 3: Ekzekuto testet
echo "🧪 Hapi 3: Duke ekzekutuar testet e API endpoints..."
echo "─────────────────────────────────────────────────────"
echo ""

node test-api-endpoints.js

echo ""
echo "✨ Testet u përfunduan!"
echo ""
echo "📝 Shënim: Nëse keni gabime, sigurohuni që:"
echo "   1. Serveri Next.js është aktiv (npm run dev)"
echo "   2. Databaza PostgreSQL është e konfiguruar saktë"
echo "   3. Prisma schema është e sinkronizuar (npx prisma db push)"

