# 🐳 Docker Setup për Pastro.com

## 📖 Çfarë është Docker dhe Pse ta Përdorim?

**Docker** është një platformë që përdor **containers** për të paketuar aplikacionin me të gjitha dependencies e tij.

### 🎯 Përfitimet:

1. ✅ **Konsistencë** - Funksionon njësoj në çdo kompjuter (Mac, Linux, Windows)
2. ✅ **Lehtësi** - Nuk duhet të instalosh PostgreSQL, Node.js manualisht
3. ✅ **Isolim** - Nuk ndikon në sistemin lokal
4. ✅ **Portabilitet** - Mund ta ekzekutosh kudo që ka Docker
5. ✅ **Deployment** - Lehtë për të deployuar në cloud

---

## 🚀 Quick Start

### 1. Instalo Docker Desktop

**macOS:**
- Shkarko nga: https://www.docker.com/products/docker-desktop
- Ose: `brew install --cask docker`

**Linux:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

### 2. Start Aplikacionin

```bash
# Start të gjitha services (Next.js + PostgreSQL)
docker-compose up -d

# Shiko logs
docker-compose logs -f
```

### 3. Setup Database

```bash
# Push Prisma schema
docker-compose exec app npx prisma db push

# Seed database (opsional)
docker-compose exec app npm run db:seed
```

### 4. Hap Browser

Shko në: `http://localhost:3000`

---

## 📋 Komanda të Rëndësishme

### Start/Stop

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Restart
docker-compose restart app

# Shiko status
docker-compose ps
```

### Logs

```bash
# Të gjitha logs
docker-compose logs

# Një service specifik
docker-compose logs app
docker-compose logs postgres

# Follow (real-time)
docker-compose logs -f app
```

### Database

```bash
# Prisma Studio (GUI)
docker-compose exec app npx prisma studio

# PostgreSQL shell
docker-compose exec postgres psql -U pastro_user -d pastro_db

# Backup
docker-compose exec postgres pg_dump -U pastro_user pastro_db > backup.sql
```

---

## 🔧 Development Mode (me Hot Reload)

```bash
# Start development version
docker-compose --profile dev up app-dev postgres

# Aplikacioni do të jetë në http://localhost:3001
```

---

## 📁 Skedarët e Krijuar

- `Dockerfile` - Production build
- `Dockerfile.dev` - Development (me hot reload)
- `docker-compose.yml` - Orchestration (Next.js + PostgreSQL)
- `docker-compose.prod.yml` - Production configuration
- `.dockerignore` - Files që nuk duhen në Docker image
- `DOCKER_GUIDE.md` - Dokumentacion i plotë
- `DOCKER_QUICK_START.md` - Quick start guide

---

## 🎯 Çfarë Bën Docker?

1. **Krijon PostgreSQL database** në një container
2. **Build Next.js aplikacionin** në një container tjetër
3. **I lidh ato** në një network të përbashkët
4. **Ruaj të dhënat** në volumes (nuk humbasin)

---

## 🐛 Troubleshooting

### Port tashmë në përdorim
```bash
# Ndrysho port në docker-compose.yml
ports:
  - "3001:3000"  # Host:Container
```

### Database nuk lidhet
```bash
# Kontrollo health
docker-compose ps

# Shiko logs
docker-compose logs postgres
```

### Rebuild pas ndryshimeve
```bash
docker-compose build --no-cache app
docker-compose up -d
```

---

**Për më shumë detaje, shiko `DOCKER_GUIDE.md`**

