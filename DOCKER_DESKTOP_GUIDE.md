# 🐳 Si të Startosh Aplikacionin me Docker Desktop

## 📋 Hapat e Detajuara

### ✅ Hapi 1: Verifiko Docker Desktop

1. **Hap Docker Desktop** aplikacionin
2. **Prit** që të shfaqet "Engine running" me green dot ✅ në status bar (poshtë)
3. Nëse shfaqet green dot, Docker është gati!

---

### ✅ Hapi 2: Hap Terminal

1. **Hap Terminal** (në macOS: `Cmd + Space`, shkruaj "Terminal")
2. **Shko në folder-in e projektit:**
```bash
cd /Users/valdrinqerimi/Downloads/pastro-com-full
```

---

### ✅ Hapi 3: Verifiko .env File

Kontrollo nëse `.env` file ekziston dhe ka vlerat e duhura:

```bash
# Shiko nëse .env ekziston
ls -la .env

# Nëse nuk ekziston, kopjo nga env.example
cp env.example .env
```

**Pastaj edito `.env` file dhe sigurohu që ka:**
```env
DATABASE_URL=postgresql://pastro_user:pastro_password@postgres:5432/pastro_db?schema=public
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-minimum-32-characters-long
```

---

### ✅ Hapi 4: Start Docker Services

**Në terminal, ekzekuto:**

```bash
docker-compose up -d
```

**Çfarë bën kjo:**
- ✅ Krijon PostgreSQL database në një container
- ✅ Build Next.js aplikacionin në një container tjetër
- ✅ Start të gjitha services

**Duhet të shohësh:**
```
Creating pastro-postgres ... done
Creating pastro-app      ... done
```

---

### ✅ Hapi 5: Verifiko në Docker Desktop

1. **Hap Docker Desktop**
2. **Kliko "Containers"** në sidebar (majtas)
3. **Duhet të shohësh 2 containers:**
   - `pastro-postgres` - running ✅
   - `pastro-app` - running ✅

---

### ✅ Hapi 6: Setup Database

**Në terminal, ekzekuto:**

```bash
# Push Prisma schema në database
docker-compose exec app npx prisma db push

# Seed database me të dhëna fillestare (opsional)
docker-compose exec app npm run db:seed
```

---

### ✅ Hapi 7: Verifiko që Po Funksionon

**Në terminal:**
```bash
# Shiko status
docker-compose ps

# Shiko logs
docker-compose logs -f app
```

**Në Docker Desktop:**
- Kliko në container `pastro-app`
- Shiko "Logs" tab për të parë output

**Në Browser:**
- Shko në: `http://localhost:3000`
- Aplikacioni duhet të shfaqet! 🎉

---

## 🎯 Komanda të Rëndësishme

### Start/Stop

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Restart
docker-compose restart app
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

### Status

```bash
# Shiko status
docker-compose ps

# Ose në Docker Desktop:
# Kliko "Containers" dhe shiko status
```

---

## 🐛 Troubleshooting

### Problemi: Port 3000 tashmë në përdorim

**Zgjidhja:**
1. Ndrysho port në `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Përdor port 3001
```

2. Ose stop server-in lokal:
```bash
# Gjej procesin
lsof -i :3000

# Kill procesin
kill -9 <PID>
```

### Problemi: Database nuk lidhet

**Zgjidhja:**
```bash
# Kontrollo nëse postgres është healthy
docker-compose ps

# Shiko logs
docker-compose logs postgres

# Restart postgres
docker-compose restart postgres
```

### Problemi: Build dështon

**Zgjidhja:**
```bash
# Clean build
docker-compose down
docker-compose build --no-cache app
docker-compose up -d
```

### Problemi: Container nuk starton

**Në Docker Desktop:**
1. Kliko në container që nuk po funksionon
2. Shiko "Logs" tab për të parë error
3. Shiko "Inspect" tab për detaje

---

## 📊 Si të Shohësh Status në Docker Desktop

1. **Hap Docker Desktop**
2. **Kliko "Containers"** në sidebar
3. **Shiko status:**
   - 🟢 Green = Running
   - 🔴 Red = Stopped
   - 🟡 Yellow = Restarting

4. **Kliko në një container** për të parë:
   - **Logs** - Output dhe errors
   - **Inspect** - Detaje teknike
   - **Stats** - CPU, Memory usage
   - **Terminal** - Shell access

---

## ✅ Checklist

- [ ] Docker Desktop është i startuar dhe "Engine running"
- [ ] Terminal është në folder-in e projektit
- [ ] `.env` file ekziston dhe është i plotësuar
- [ ] `docker-compose up -d` u ekzekutua me sukses
- [ ] Në Docker Desktop shoh 2 containers running
- [ ] `docker-compose exec app npx prisma db push` u ekzekutua
- [ ] Aplikacioni hapet në `http://localhost:3000`

---

## 🎓 Tips

1. **Përdor Docker Desktop GUI** për të parë logs dhe status
2. **Përdor terminal** për komanda
3. **Nëse ka probleme**, shiko logs në Docker Desktop
4. **Nëse port është i zënë**, ndrysho port në `docker-compose.yml`

---

**Për më shumë detaje, shiko `DOCKER_GUIDE.md`**

