# 🚀 Udhëzues për Deploy të Pastro.com me Docker

## 📋 Përmbledhje

Ky udhëzues tregon si të:
1. Bësh push kodin në GitHub
2. Klonosh dhe startosh aplikacionin në një PC tjetër përmes Docker

---

## 📤 Hapi 1: Push në GitHub

### 1.1 Verifiko Statusin e Git

```bash
cd /Users/valdrinqerimi/Downloads/pastro-com-full
git status
```

### 1.2 Shto të gjitha Ndryshimet

```bash
# Shto të gjitha file-at (përfshirë file-at e reja)
git add .

# Ose shto file-at specifik:
git add Dockerfile Dockerfile.dev docker-compose.yml
git add public/
git add src/
git add prisma/
git add package.json
git add next.config.ts
```

### 1.3 Krijo Commit

```bash
git commit -m "Add Docker support and update HTML files for production"
```

### 1.4 Push në GitHub

```bash
# Nëse është hera e parë, shto remote:
# git remote add origin https://github.com/TU_USERNAME/pastro-com-full.git

# Push në GitHub
git push origin main

# Ose nëse branch-i është master:
# git push origin master
```

---

## 💻 Hapi 2: Setup në PC Tjetër

### 2.1 Instalo Docker Desktop

1. **Shkarko Docker Desktop:**
   - macOS: https://www.docker.com/products/docker-desktop
   - Windows: https://www.docker.com/products/docker-desktop
   - Linux: https://docs.docker.com/engine/install/

2. **Instalo dhe starto Docker Desktop**
   - Prit që të shfaqet "Engine running" ✅

### 2.2 Klono Repositorin

```bash
# Klono repositorin nga GitHub
git clone https://github.com/TU_USERNAME/pastro-com-full.git

# Ose nëse përdor SSH:
# git clone git@github.com:TU_USERNAME/pastro-com-full.git

# Shko në folder-in e projektit
cd pastro-com-full
```

### 2.3 Verifiko File-at e Nevojshëm

Kontrollo që këto file-a ekzistojnë:
- ✅ `Dockerfile`
- ✅ `Dockerfile.dev`
- ✅ `docker-compose.yml`
- ✅ `package.json`
- ✅ `prisma/schema.prisma`
- ✅ `next.config.ts`
- ✅ `public/` folder me të gjitha HTML file-at

---

## 🐳 Hapi 3: Start Aplikacionin me Docker

### 3.1 Verifiko Docker Desktop

1. **Hap Docker Desktop**
2. **Prit që të shfaqet "Engine running"** me green dot ✅

### 3.2 Start Services

```bash
# Nëse je në folder-in e projektit
cd pastro-com-full

# Start Docker services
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

### 3.3 Verifiko Status

```bash
# Shiko status
docker-compose ps
```

**Duhet të shohësh:**
```
NAME              STATUS
pastro-postgres   Up (healthy)
pastro-app        Up
```

### 3.4 Setup Database

```bash
# Push Prisma schema në database
docker-compose exec app prisma db push --skip-generate

# Seed database me të dhëna fillestare (opsional)
docker-compose exec app npm run db:seed
```

### 3.5 Hap Browser

**Shko në:**
```
http://localhost:3000/demo-sq-fixed.html
```

**Aplikacioni duhet të shfaqet!** 🎉

---

## 📋 Komanda të Dobishme

### Status dhe Logs

```bash
# Shiko status
docker-compose ps

# Shiko logs
docker-compose logs -f app

# Shiko logs për postgres
docker-compose logs -f postgres
```

### Stop dhe Start

```bash
# Stop services
docker-compose down

# Start services
docker-compose up -d

# Restart një service
docker-compose restart app
```

### Rebuild (nëse ka ndryshime në kod)

```bash
# Stop services
docker-compose down

# Rebuild dhe start
docker-compose up -d --build
```

### Database Commands

```bash
# Push schema
docker-compose exec app prisma db push --skip-generate

# Seed database
docker-compose exec app npm run db:seed

# Prisma Studio (për të parë databazën)
docker-compose exec app npx prisma studio
```

---

## 🔧 Troubleshooting

### Problemi: Port 3000 tashmë në përdorim

**Zgjidhja:**
```bash
# Gjej procesin që përdor port 3000
lsof -i :3000

# Kill procesin
kill -9 <PID>

# Ose ndrysho port në docker-compose.yml:
# ports:
#   - "3001:3000"  # Përdor port 3001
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

### Problemi: File-at HTML nuk shfaqen

**Zgjidhja:**
```bash
# Verifiko që file-at janë në public/
ls -la public/*.html

# Restart app
docker-compose restart app
```

---

## 📊 Checklist për Deploy

### Para Push në GitHub:
- [ ] Të gjitha file-at janë të commit-uar
- [ ] `.env` file nuk është në git (është në `.gitignore`)
- [ ] `node_modules/` nuk është në git
- [ ] `.next/` nuk është në git
- [ ] Docker file-at janë të commit-uar

### Në PC Tjetër:
- [ ] Docker Desktop është i instaluar dhe po funksionon
- [ ] Repositoria është e klonuar
- [ ] `docker-compose up -d` u ekzekutua me sukses
- [ ] Database është setup (prisma db push)
- [ ] Aplikacioni hapet në `http://localhost:3000/demo-sq-fixed.html`

---

## 🌐 URL të Disponueshëm

Pas startimit, këto URL janë të disponueshëm:

- `http://localhost:3000/demo-sq-fixed.html` - Faqja kryesore
- `http://localhost:3000/register-sq.html` - Regjistrim kompani
- `http://localhost:3000/register-user-sq.html` - Regjistrim përdoruesi
- `http://localhost:3000/signin-sq.html` - Login
- `http://localhost:3000/admin-approve-sq.html` - Admin panel
- `http://localhost:3000/pastrimi-brendshem.html` - Pastrimi i Shtëpisë
- `http://localhost:3000/pastrimi-zyres.html` - Pastrimi i Zyrës
- `http://localhost:3000/sherbimet-sq.html` - Shërbimet

---

## 📝 Shënime të Rëndësishme

1. **Environment Variables:**
   - Nëse ke `.env` file lokal, krijo `.env.example` dhe dokumento variablat
   - Në PC tjetër, kopjo `.env.example` në `.env` dhe plotëso vlerat

2. **Database:**
   - Të dhënat e databazës ruhen në Docker volume `postgres_data`
   - Nëse fshish container-in, të dhënat mbeten (përveç nëse fshish volume-in)

3. **Production:**
   - Për production, ndrysho `NEXTAUTH_SECRET` dhe credentials të tjera
   - Përdor environment variables për secrets

---

## 🎓 Tips

1. **Përdor Docker Desktop GUI** për të parë logs dhe status
2. **Përdor `docker-compose logs -f`** për të parë logs në real-time
3. **Nëse ka probleme**, shiko logs në Docker Desktop ose terminal
4. **Nëse port është i zënë**, ndrysho port në `docker-compose.yml`

---

**Për më shumë detaje, shiko `DOCKER_GUIDE.md` dhe `DOCKER_DESKTOP_GUIDE.md`**

