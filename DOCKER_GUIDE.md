# 🐳 Docker Guide për Pastro.com

## 📖 Çfarë është Docker?

**Docker** është një platformë që përdor **containers** për të paketuar aplikacionin me të gjitha dependencies e tij. Kjo do të thotë:

✅ **Konsistencë** - Aplikacioni funksionon njësoj në çdo mjedis (development, staging, production)
✅ **Isolim** - Aplikacioni dhe database janë të izoluar në containers të veçantë
✅ **Lehtësi** - Nuk duhet të instalosh PostgreSQL, Node.js, etj. manualisht
✅ **Portabilitet** - Mund ta ekzekutosh kudo që ka Docker

---

## 🏗️ Struktura e Docker Setup

```
pastro-com-full/
├── Dockerfile              # Për production build
├── Dockerfile.dev          # Për development (me hot reload)
├── docker-compose.yml      # Orchestration (Next.js + PostgreSQL)
├── .dockerignore          # Files që nuk duhen në Docker image
└── DOCKER_GUIDE.md        # Ky dokument
```

---

## 🚀 Si të Përdoret

### 1. **Production Setup** (me docker-compose)

```bash
# Build dhe start të gjitha services
docker-compose up -d

# Ose nëse dëshiron të shohësh logs
docker-compose up
```

Kjo do të:
- ✅ Krijon PostgreSQL database në container
- ✅ Build Next.js aplikacionin
- ✅ Start të gjitha services
- ✅ Aplikacioni do të jetë në `http://localhost:3000`

### 2. **Development Setup** (me hot reload)

```bash
# Start vetëm development version
docker-compose --profile dev up app-dev postgres
```

Kjo do të:
- ✅ Start PostgreSQL
- ✅ Start Next.js me hot reload
- ✅ Ndryshimet në kod reflektohen automatikisht

### 3. **Database Migrations**

```bash
# Push Prisma schema në database
docker-compose exec app npx prisma db push

# Ose nëse je në development
docker-compose exec app-dev npx prisma db push

# Generate Prisma Client
docker-compose exec app npx prisma generate
```

### 4. **Seed Database**

```bash
# Seed database me të dhëna fillestare
docker-compose exec app npm run db:seed
```

---

## 📋 Komanda të Rëndësishme

### Start/Stop Services

```bash
# Start të gjitha services
docker-compose up -d

# Stop të gjitha services
docker-compose down

# Stop dhe fshi volumes (database data)
docker-compose down -v

# Restart një service
docker-compose restart app
```

### Logs

```bash
# Shiko logs për të gjitha services
docker-compose logs

# Shiko logs për një service specifik
docker-compose logs app
docker-compose logs postgres

# Follow logs (real-time)
docker-compose logs -f app
```

### Database Access

```bash
# Hyr në PostgreSQL shell
docker-compose exec postgres psql -U pastro_user -d pastro_db

# Ose përdor Prisma Studio
docker-compose exec app npx prisma studio
```

### Rebuild

```bash
# Rebuild aplikacionin pas ndryshimeve
docker-compose build app

# Rebuild dhe restart
docker-compose up -d --build
```

---

## 🔧 Konfigurimi

### Environment Variables

Krijo një `.env` file në root:

```env
# Database (përdoret automatikisht nga docker-compose)
DATABASE_URL=postgresql://pastro_user:pastro_password@postgres:5432/pastro_db?schema=public

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-min-32-chars

# OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FACEBOOK_CLIENT_ID=your-facebook-app-id
FACEBOOK_CLIENT_SECRET=your-facebook-app-secret

# SMTP (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@pastro.com
```

### Ports

Nëse porti 3000 ose 5432 janë të zënë, mund t'i ndryshosh në `docker-compose.yml`:

```yaml
ports:
  - "3001:3000"  # Host:Container
  - "5433:5432"  # Host:Container
```

---

## 🗄️ Database

### Volume Persistence

Database data ruhet në Docker volume `postgres_data`. Kjo do të thotë:
- ✅ Të dhënat nuk humbasin kur restart container
- ✅ Të dhënat ruhen edhe pas `docker-compose down`

### Backup Database

```bash
# Backup
docker-compose exec postgres pg_dump -U pastro_user pastro_db > backup.sql

# Restore
docker-compose exec -T postgres psql -U pastro_user pastro_db < backup.sql
```

---

## 🐛 Troubleshooting

### Problemi: Port tashmë në përdorim

```bash
# Gjej procesin që përdor portin
lsof -i :3000
lsof -i :5432

# Ose ndrysho port në docker-compose.yml
```

### Problemi: Database nuk lidhet

```bash
# Kontrollo nëse postgres është healthy
docker-compose ps

# Shiko logs
docker-compose logs postgres

# Test connection
docker-compose exec app npx prisma db push
```

### Problemi: Build dështon

```bash
# Clean build
docker-compose down
docker-compose build --no-cache app
docker-compose up -d
```

### Problemi: Prisma Client nuk gjenerohet

```bash
# Generate Prisma Client në container
docker-compose exec app npx prisma generate
```

---

## 📊 Architecture

```
┌─────────────────────────────────────────┐
│         Docker Network                  │
│                                         │
│  ┌──────────────┐    ┌──────────────┐  │
│  │   Next.js    │───▶│  PostgreSQL  │  │
│  │   App        │    │  Database    │  │
│  │  :3000       │    │  :5432       │  │
│  └──────────────┘    └──────────────┘  │
│                                         │
└─────────────────────────────────────────┘
         │                    │
         ▼                    ▼
    localhost:3000      localhost:5432
```

---

## 🎯 Përfitimet e Docker

1. **Konsistencë** - Funksionon njësoj në çdo mjedis
2. **Isolim** - Nuk ndikon në sistemin lokal
3. **Lehtësi** - Nuk duhet të instalosh PostgreSQL manualisht
4. **Portabilitet** - Mund ta ekzekutosh kudo
5. **Scalability** - Mund të shtosh më shumë instances
6. **CI/CD** - Lehtë për deployment

---

## 🚢 Deployment

### Production Deployment

1. **Build image:**
```bash
docker build -t pastro-app:latest .
```

2. **Run me docker-compose:**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. **Ose deploy në cloud:**
   - AWS ECS
   - Google Cloud Run
   - Azure Container Instances
   - DigitalOcean App Platform

---

## 📝 Next Steps

1. ✅ Krijo `.env` file me environment variables
2. ✅ Run `docker-compose up -d`
3. ✅ Push Prisma schema: `docker-compose exec app npx prisma db push`
4. ✅ Seed database: `docker-compose exec app npm run db:seed`
5. ✅ Hap `http://localhost:3000`

---

**Data:** 21 Dhjetor 2025
**Version:** 1.0.0

