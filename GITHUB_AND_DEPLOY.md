# 📤 Push në GitHub dhe Deploy në PC Tjetër

## 🎯 Hapat e Plotë

---

## 📤 PART 1: Push në GitHub (Në PC Tënd)

### Hapi 1: Verifiko Statusin

```bash
cd /Users/valdrinqerimi/Downloads/pastro-com-full
git status
```

### Hapi 2: Shto të gjitha Ndryshimet

```bash
git add .
```

### Hapi 3: Krijo Commit

```bash
git commit -m "Add Docker support, update HTML files, and fix Prisma configuration"
```

### Hapi 4: Push në GitHub

```bash
# Nëse është hera e parë, shto remote:
# git remote add origin https://github.com/TU_USERNAME/pastro-com-full.git

# Push
git push origin main

# Ose nëse branch-i është master:
# git push origin master
```

**✅ Kodi është në GitHub!**

---

## 💻 PART 2: Deploy në PC Tjetër

### Hapi 1: Instalo Docker Desktop

1. Shkarko: https://www.docker.com/products/docker-desktop
2. Instalo dhe starto Docker Desktop
3. Prit që të shfaqet "Engine running" ✅

### Hapi 2: Klono Repositorin

```bash
git clone https://github.com/TU_USERNAME/pastro-com-full.git
cd pastro-com-full
```

### Hapi 3: Start Aplikacionin

```bash
# Start Docker services
docker-compose up -d
```

**Duhet të shohësh:**
```
Creating pastro-postgres ... done
Creating pastro-app      ... done
```

### Hapi 4: Setup Database

```bash
# Prit 5 sekonda që postgres të jetë gati
sleep 5

# Push Prisma schema
docker-compose exec app prisma db push --skip-generate
```

### Hapi 5: Hap Browser

```
http://localhost:3000/demo-sq-fixed.html
```

**🎉 Aplikacioni është gati!**

---

## 📋 Komanda të Shpejta

```bash
# Status
docker-compose ps

# Logs
docker-compose logs -f app

# Stop
docker-compose down

# Restart
docker-compose restart app
```

---

## ⚠️ Nëse ka Probleme

### Port 3000 i zënë:
```bash
lsof -i :3000
kill -9 <PID>
```

### Database nuk lidhet:
```bash
docker-compose restart postgres
docker-compose exec app prisma db push --skip-generate
```

### Build dështon:
```bash
docker-compose down
docker-compose build --no-cache app
docker-compose up -d
```

---

## ✅ Checklist

### Para Push:
- [ ] `git add .` u ekzekutua
- [ ] `git commit` u ekzekutua
- [ ] `git push` u ekzekutua me sukses

### Në PC Tjetër:
- [ ] Docker Desktop është i instaluar
- [ ] Repositoria është e klonuar
- [ ] `docker-compose up -d` u ekzekutua
- [ ] `prisma db push` u ekzekutua
- [ ] Aplikacioni hapet në browser

---

**Për më shumë detaje, shiko `DEPLOYMENT_GUIDE.md`**

