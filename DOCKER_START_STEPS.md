# 🚀 Hapat për të Startuar Aplikacionin në Docker

## ✅ Hapi 1: Verifiko që Docker Desktop është i Startuar

1. Hap **Docker Desktop** aplikacionin
2. Prit që të shfaqet "Engine running" në status bar (poshtë)
3. Nëse shfaqet green dot ✅, Docker është gati

---

## ✅ Hapi 2: Krijo .env File (nëse nuk ekziston)

```bash
# Në terminal, shko në folder-in e projektit
cd /Users/valdrinqerimi/Downloads/pastro-com-full

# Kopjo env.example si .env
cp env.example .env
```

**Pastaj edito `.env` file dhe plotëso:**
```env
DATABASE_URL=postgresql://pastro_user:pastro_password@postgres:5432/pastro_db?schema=public
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-minimum-32-characters-long
```

---

## ✅ Hapi 3: Start Docker Services

### Opsioni A: Përdor Script (Më i Lehtë)

```bash
./docker-start.sh
```

### Opsioni B: Manualisht

```bash
# Start të gjitha services
docker-compose up -d

# Shiko logs për të parë nëse po funksionon
docker-compose logs -f
```

---

## ✅ Hapi 4: Setup Database

```bash
# Push Prisma schema në database
docker-compose exec app npx prisma db push

# Seed database me të dhëna fillestare (opsional)
docker-compose exec app npm run db:seed
```

---

## ✅ Hapi 5: Verifiko që Po Funksionon

1. **Shiko status:**
```bash
docker-compose ps
```

Duhet të shohësh:
- `pastro-postgres` - running
- `pastro-app` - running

2. **Hap browser:**
- Shko në: `http://localhost:3000`
- Aplikacioni duhet të shfaqet! 🎉

---

## 📋 Komanda të Dobishme

```bash
# Shiko logs
docker-compose logs -f app

# Stop services
docker-compose down

# Restart
docker-compose restart app

# Shiko status
docker-compose ps
```

---

## 🐛 Nëse Ka Probleme

### Problemi: Port 3000 tashmë në përdorim

```bash
# Ndrysho port në docker-compose.yml
ports:
  - "3001:3000"  # Përdor port 3001 në vend të 3000
```

### Problemi: Database nuk lidhet

```bash
# Kontrollo nëse postgres është healthy
docker-compose ps

# Shiko logs
docker-compose logs postgres
```

### Problemi: Build dështon

```bash
# Rebuild
docker-compose build --no-cache app
docker-compose up -d
```

---

## ✅ Checklist

- [ ] Docker Desktop është i startuar
- [ ] `.env` file ekziston dhe është i plotësuar
- [ ] `docker-compose up -d` u ekzekutua me sukses
- [ ] `docker-compose ps` tregon që services janë running
- [ ] `docker-compose exec app npx prisma db push` u ekzekutua
- [ ] Aplikacioni hapet në `http://localhost:3000`

---

**Nëse ke probleme, më trego dhe do ta rregullojmë!**

