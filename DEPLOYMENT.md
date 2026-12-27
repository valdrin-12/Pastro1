# Deployment Guide - Pastro.com

Ky udhëzues shpjegon si të deploy-oni Pastro.com në **Render** me **Supabase** si bazë të dhënash.

## 📋 Parakushtet

1. Llogari në [Supabase](https://supabase.com)
2. Llogari në [Render](https://render.com)
3. Git repository (GitHub, GitLab, ose Bitbucket)

---

## 🗄️ Hapi 1: Konfiguro Supabase

### 1.1 Krijo projekt të ri në Supabase

1. Shko te [Supabase Dashboard](https://app.supabase.com)
2. Kliko **New Project**
3. Zgjidh organizatën dhe vendos:
   - **Name**: `pastro-com`
   - **Database Password**: Ruaje këtë fjalëkalim!
   - **Region**: Zgjidh rajonin më të afërt (p.sh. `eu-central-1` për Frankfurt)
4. Kliko **Create new project**

### 1.2 Merr Connection Strings

1. Shko te **Settings** > **Database**
2. Kopjo këto dy URL:

**Connection String (Transaction/Pooler)** - për `DATABASE_URL`:
```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true
```

**Direct Connection** - për `DIRECT_URL`:
```
postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres
```

> ⚠️ Zëvendëso `[PASSWORD]` me fjalëkalimin e bazës së të dhënave që vendose më parë.

---

## 🚀 Hapi 2: Deploy në Render

### 2.1 Lidh Repository

1. Shko te [Render Dashboard](https://dashboard.render.com)
2. Kliko **New** > **Web Service**
3. Lidh GitHub/GitLab repository-n tënde
4. Zgjidh repository-n `pastro-com`

### 2.2 Konfiguro Web Service

Vendos këto settings:

| Setting | Value |
|---------|-------|
| **Name** | `pastro-com` |
| **Region** | `Frankfurt (EU Central)` |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm ci && npx prisma generate && npm run build` |
| **Start Command** | `npm run start` |
| **Plan** | `Free` (ose `Starter` për production) |

### 2.3 Vendos Environment Variables

Në seksionin **Environment**, shto këto variabla:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | `postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres` |
| `NEXTAUTH_URL` | `https://pastro-com.onrender.com` (URL-ja e Render) |
| `NEXTAUTH_SECRET` | Gjenero me: `openssl rand -base64 32` |
| `JWT_SECRET` | Gjenero me: `openssl rand -base64 32` |

**Opsionale (për OAuth):**
| Key | Value |
|-----|-------|
| `GOOGLE_CLIENT_ID` | Nga Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Nga Google Cloud Console |
| `FACEBOOK_CLIENT_ID` | Nga Facebook Developers |
| `FACEBOOK_CLIENT_SECRET` | Nga Facebook Developers |

**Opsionale (për Email):**
| Key | Value |
|-----|-------|
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | Email-i yt |
| `SMTP_PASS` | App password |
| `EMAIL_FROM` | `Pastro.com <noreply@pastro.com>` |

### 2.4 Deploy

1. Kliko **Create Web Service**
2. Prit derisa build-i të përfundojë (rreth 3-5 minuta)

---

## 🗃️ Hapi 3: Inicializo Bazën e të Dhënave

Pas deploy-imit të parë, duhet të krijosh tabelat në Supabase.

### Opsioni A: Nga Render Shell

1. Në Render dashboard, shko te service-i yt
2. Kliko **Shell** tab
3. Ekzekuto:

```bash
npx prisma db push
```

### Opsioni B: Lokalisht

1. Vendos `DATABASE_URL` dhe `DIRECT_URL` në `.env.local`
2. Ekzekuto:

```bash
npx prisma db push
```

### Seed Data (Opsionale)

Për të shtuar të dhëna fillestare (qytete, shërbime, etj.):

```bash
npm run db:seed
```

---

## ✅ Hapi 4: Verifiko Deployment

1. Hap URL-në e Render (p.sh. `https://pastro-com.onrender.com`)
2. Testo funksionalitetet:
   - [ ] Faqja kryesore ngarkohet
   - [ ] Regjistrimi funksionon
   - [ ] Kyçja funksionon
   - [ ] Kompanitë shfaqen

---

## 🔧 Troubleshooting

### Build fails me "prisma generate"

Sigurohu që `postinstall` script ekziston në `package.json`:
```json
"scripts": {
  "postinstall": "prisma generate"
}
```

### Database connection error

1. Verifiko që `DATABASE_URL` dhe `DIRECT_URL` janë të sakta
2. Sigurohu që fjalëkalimi nuk ka karaktere speciale të pa-encode-uara
3. Kontrollo që IP-ja e Render nuk është e bllokuar në Supabase

### "Module not found" errors

Ekzekuto në Render Shell:
```bash
npm ci
npx prisma generate
```

### OAuth redirect errors

Sigurohu që `NEXTAUTH_URL` është e saktë dhe përfshin `https://`

---

## 📊 Monitorimi

### Render Logs

Shko te **Logs** tab në Render dashboard për të parë logs në kohë reale.

### Supabase Dashboard

Përdor Supabase dashboard për:
- **Table Editor**: Shiko/edito të dhënat
- **SQL Editor**: Ekzekuto queries
- **Logs**: Shiko database logs

---

## 🔄 Updates

Për të deploy-uar ndryshime të reja:

1. Push ndryshimet në Git:
```bash
git add .
git commit -m "Update"
git push origin main
```

2. Render do të deploy-ojë automatikisht (auto-deploy)

---

## 💰 Kostot

### Supabase Free Tier
- 500MB database
- 2GB bandwidth/muaj
- 50,000 monthly active users

### Render Free Tier
- 750 orë/muaj
- Auto-sleep pas 15 min inaktiviteti
- Spin-up delay ~30 sekonda

### Për Production
- **Supabase Pro**: $25/muaj
- **Render Starter**: $7/muaj

---

## 🔗 Lidhje të Dobishme

- [Supabase Docs](https://supabase.com/docs)
- [Render Docs](https://render.com/docs)
- [Prisma with Supabase](https://www.prisma.io/docs/guides/database/supabase)
- [NextAuth.js Docs](https://next-auth.js.org/getting-started/introduction)
