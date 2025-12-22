# 🧹 Pastro.com - Portali i Shërbimeve të Pastrimit për Kosovën

Aplikacion web për lidhjen e klientëve me kompani profesionale pastrimi nëpër qytetet e Kosovës.

## 🚀 Quick Start me Docker

### Kërkesat
- Docker Desktop (instaluar dhe running)
- Git

### Hapat

1. **Klononi repositorin:**
```bash
git clone https://github.com/TU_USERNAME/pastro-com-full.git
cd pastro-com-full
```

2. **Startoni me Docker:**
```bash
docker-compose up -d
```

3. **Setup database:**
```bash
docker-compose exec app prisma db push --skip-generate
```

4. **Hapni browser:**
```
http://localhost:3000/demo-sq-fixed.html
```

**Gati!** 🎉

## 📚 Dokumentacion

- **`QUICK_START.md`** - Start i shpejtë (5 minuta)
- **`DEPLOYMENT_GUIDE.md`** - Udhëzues i plotë për deploy
- **`DOCKER_GUIDE.md`** - Detaje për Docker
- **`DOCKER_DESKTOP_GUIDE.md`** - Si të përdorësh Docker Desktop

## 🛠️ Teknologjitë

- **Next.js 15** - React framework
- **PostgreSQL** - Database
- **Prisma** - ORM
- **Docker** - Containerization
- **NextAuth.js** - Authentication

## 📋 Komanda të Dobishme

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Logs
docker-compose logs -f app

# Status
docker-compose ps

# Database push
docker-compose exec app prisma db push --skip-generate
```

## 🌐 URL të Disponueshëm

- `http://localhost:3000/demo-sq-fixed.html` - Faqja kryesore
- `http://localhost:3000/register-sq.html` - Regjistrim kompani
- `http://localhost:3000/signin-sq.html` - Login
- `http://localhost:3000/admin-approve-sq.html` - Admin panel

## 📝 License

ISC
