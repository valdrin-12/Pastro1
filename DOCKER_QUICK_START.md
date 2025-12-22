# 🐳 Docker Quick Start - Çfarë është Docker?

## 🤔 Çfarë është Docker?

**Docker** është një mjet që paketon aplikacionin dhe të gjitha dependencies e tij në një "container". 

### Analoji e Thjeshtë:
- **Para Docker:** Duhet të instalosh PostgreSQL, Node.js, dhe të gjitha dependencies manualisht në çdo kompjuter
- **Me Docker:** Thjesht ekzekuton një komandë dhe gjithçka funksionon automatikisht!

---

## ✅ Përfitimet

1. **Konsistencë** - Funksionon njësoj në çdo kompjuter
2. **Lehtësi** - Nuk duhet të instalosh PostgreSQL, Node.js, etj.
3. **Isolim** - Nuk ndikon në sistemin lokal
4. **Portabilitet** - Mund ta ekzekutosh kudo

---

## 🚀 Si të Përdoret (3 Hapa)

### Hapi 1: Instalo Docker

**macOS:**
```bash
# Shkarko Docker Desktop nga: https://www.docker.com/products/docker-desktop
# Ose me Homebrew:
brew install --cask docker
```

**Linux:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

### Hapi 2: Krijo .env file

```bash
# Kopjo env.example dhe plotëso
cp env.example .env
```

### Hapi 3: Start Docker

```bash
# Start të gjitha services (Next.js + PostgreSQL)
docker-compose up -d

# Shiko logs
docker-compose logs -f
```

**Kjo është e gjitha!** Aplikacioni do të jetë në `http://localhost:3000`

---

## 📋 Komanda Bazë

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Restart
docker-compose restart

# Shiko status
docker-compose ps

# Shiko logs
docker-compose logs -f app
```

---

## 🗄️ Database Setup

```bash
# Push Prisma schema
docker-compose exec app npx prisma db push

# Seed database
docker-compose exec app npm run db:seed

# Prisma Studio (GUI për database)
docker-compose exec app npx prisma studio
```

---

## 🎯 Çfarë Bën Docker?

1. **Krijon PostgreSQL** në një container të veçantë
2. **Build Next.js aplikacionin** në një container tjetër
3. **I lidh ato** në një network të përbashkët
4. **Ruaj të dhënat** në volumes (nuk humbasin pas restart)

---

## 📊 Struktura

```
┌─────────────────────────────────┐
│      Docker Network              │
│                                  │
│  ┌──────────┐    ┌──────────┐   │
│  │ Next.js  │───▶│PostgreSQL│   │
│  │ :3000    │    │ :5432    │   │
│  └──────────┘    └──────────┘   │
│                                  │
└─────────────────────────────────┘
```

---

## ❓ Pyetje të Shpeshta

**P: A duhet të instaloj PostgreSQL në kompjuterin tim?**
**R:** JO! Docker e instalon automatikisht në container.

**P: A do të humbas të dhënat pas restart?**
**R:** JO! Të dhënat ruhen në Docker volumes.

**P: Si të ndaloj Docker?**
**R:** `docker-compose down`

**P: Si të shoh nëse Docker po funksionon?**
**R:** `docker-compose ps`

---

**Për më shumë detaje, shiko `DOCKER_GUIDE.md`**

