# ⚡ Quick Start - Pastro.com me Docker

## 🚀 Start i Shpejtë (5 minuta)

### 1. Klono Repositorin

```bash
git clone https://github.com/TU_USERNAME/pastro-com-full.git
cd pastro-com-full
```

### 2. Start me Docker

```bash
docker-compose up -d
```

### 3. Setup Database

```bash
docker-compose exec app prisma db push --skip-generate
```

### 4. Hap Browser

```
http://localhost:3000/demo-sq-fixed.html
```

**Gati!** 🎉

---

## 📋 Komanda Bazë

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Logs
docker-compose logs -f app

# Status
docker-compose ps
```

---

**Për detaje të plota, shiko `DEPLOYMENT_GUIDE.md`**

