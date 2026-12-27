# 🚀 QUICK START - 5 MINUTA

## 1. **Setup Supabase (2 min)**

```bash
# Shkoni në https://supabase.com
# 1. New Project
# 2. Name: pastro-com
# 3. Set password
# 4. Wait for creation

# Copy DATABASE_URL nga Settings → Database → Connection Strings
```

## 2. **Configure .env.local (1 min)**

```bash
# Edit .env.local:
DATABASE_URL="postgresql://postgres:PASSWORD@db.supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:PASSWORD@db.supabase.co:5432/postgres"
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
```

## 3. **Push Database (1 min)**

```bash
npx prisma db push
```

## 4. **Run Locally (1 min)**

```bash
npm install
npm run dev
```

Visit: `http://localhost:3000`

---

## 📚 Full Guides

- **SETUP_GUIDE.md** - Complete setup (local + production)
- **DEPLOYMENT.md** - Deploy on Render
- **SECURITY.md** - Security features
- **PROJECT_SUMMARY.md** - What was changed

---

## 🚀 Deploy on Render

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for production"
git push

# 2. Go to render.com
# New Web Service → Select repo → Deploy

# 3. Set env variables:
DATABASE_URL=postgresql://...@db.supabase.co/postgres
DIRECT_URL=postgresql://...@db.supabase.co/postgres
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=https://pastro-com.onrender.com
```

---

## ✅ Done!

Your app is now:
- ✅ Using Supabase (managed database)
- ✅ Deployed on Render (auto-scaling)
- ✅ Secure (CORS, rate limiting, validation)
- ✅ Production-ready

**Questions?** Check SETUP_GUIDE.md
