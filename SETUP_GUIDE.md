# 🎯 SETUP & DEPLOYMENT GUIDE - PASTRO.COM

Ky dokument ka hapat e detajuar për setup lokal, konfigurim të Supabase, dhe deployment në Render.

---

## ⚡ QUICK SETUP (5 MINUTA)

### 1. Clone & Install
```bash
cd pastro-com-full
npm install
```

### 2. Setup Environment
```bash
# Copy template
cp env.example .env.local

# Edit .env.local me të dhënat tuaja
```

### 3. Connect Supabase
```bash
# Në Supabase dashboard, copy DATABASE_URL
# Zëvendëso në .env.local

# Push schema
npx prisma db push

# Optional: Seed data
npx prisma db seed
```

### 4. Run Locally
```bash
npm run dev
```

Aplikacioni: `http://localhost:3000`

---

## 🔧 SETUP DETALLUAR

### Step 1: Create Supabase Project

#### 1.1 Signup/Login
- Shkoni në [supabase.com](https://supabase.com)
- Kliko "Sign up" ose login

#### 1.2 Create Project
- Kliko "New Project" ose "+" button
- Konfigurimi:
  - **Project Name**: `pastro-com`
  - **Database Password**: Set strong password (ruaj!)
  - **Region**: Europe/Ireland (o afërmë me users)

#### 1.3 Wait for Setup
- Prit derisa Project Status = "Active" (2-3 minuta)

### Step 2: Get Connection String

#### 2.1 Hapni Database Settings
- Click sidebar → "Settings" → "Database"
- Or: `https://supabase.com/dashboard/project/[PROJECT-ID]/settings/database`

#### 2.2 Copy Connection String
```
Zgjedhni: URI
Klikoni: "Copy"
```

String do duket kështu:
```
postgresql://postgres:PASSWORD@db.supabase.co:5432/postgres
```

**IMPORTANT:** Zëvendëso `PASSWORD` me database password-in që vendosët!

### Step 3: Setup Prisma

#### 3.1 Update .env.local
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:YOUR_PASSWORD@db.supabase.co:5432/postgres"
```

#### 3.2 Push Schema
```bash
npx prisma db push
```

Përgjigje: "Database created with X tables"

#### 3.3 Verify in Supabase
- Shkoni në Supabase "Table editor"
- Duhet të shohni tabela: users, companies, services, etc.

### Step 4: Setup NextAuth

#### 4.1 Generate NEXTAUTH_SECRET
```bash
# Linux/Mac:
openssl rand -base64 32

# PowerShell (Windows):
[System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((Get-Random -InputObject (1..32) -Count 32 | ForEach-Object {[char]$_} | Join-String)))
```

Copy output dhe zëvendëso në .env.local:
```env
NEXTAUTH_SECRET=YOUR_SECRET_HERE
NEXTAUTH_URL=http://localhost:3000
```

### Step 5: Setup Email (Optional)

#### 5.1 Gmail Configuration
1. Login në Gmail
2. Aktivizo 2-Step Verification: https://myaccount.google.com/security
3. Krijoni App Password:
   - Shkoni në https://myaccount.google.com/apppasswords
   - Select: Google Account → Gmail
   - Kliko "Create"
   - Copy 16-character password

4. Update .env.local:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-password
EMAIL_FROM="Pastro.com <noreply@pastro.com>"
```

#### 5.2 Alternative: SendGrid
1. Signup në [sendgrid.com](https://sendgrid.com)
2. Create API Key
3. Update .env.local:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-api-key
```

### Step 6: CORS Configuration

Update .env.local:
```env
ALLOWED_ORIGINS=http://localhost:3000
```

Për production (Render):
```env
ALLOWED_ORIGINS=https://pastro-com.onrender.com,https://pastro.com
```

---

## 🚀 DEPLOYMENT NË RENDER

### Step 1: Push në GitHub

```bash
# Initialize git (nëse nuk ekziston)
git init
git add .
git commit -m "Initial commit - Pastro.com with Supabase"

# Create repository në GitHub
# Push code
git push origin main
```

### Step 2: Connect Render

#### 2.1 Create Web Service
1. Login në [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Select GitHub repository: `pastro-com-full`

#### 2.2 Configure Service
- **Name**: `pastro-com`
- **Region**: Frankfurt (o afërmë)
- **Branch**: `main`
- **Build Command**: 
  ```
  npm install && npx prisma generate && npm run build
  ```
- **Start Command**: 
  ```
  npm run start
  ```

#### 2.3 Environment Variables

Klikoni "Advanced" → "Add Environment Variable" për çdo variable:

```env
DATABASE_URL=postgresql://postgres:PASSWORD@db.supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:PASSWORD@db.supabase.co:5432/postgres
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=https://pastro-com.onrender.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=Pastro.com <noreply@pastro.com>
ALLOWED_ORIGINS=https://pastro-com.onrender.com
NODE_ENV=production
```

#### 2.4 Deploy
- Kliko "Create Web Service"
- Prit derisa build të complete (5-10 minuta)
- Aplikacioni do jetë live në: `https://pastro-com.onrender.com`

### Step 3: Post-Deployment

#### 3.1 Check Health
```bash
curl https://pastro-com.onrender.com/api/health
```

Response duhet të jetë:
```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2024-03-17T..."
}
```

#### 3.2 Configure Auto-Deploy
1. Në Render dashboard, shkoni në Settings
2. Aktivizo "Auto-deploy on push"
3. Sada çdo push në main branch → auto deploy

---

## 🔒 SECURITY FEATURES

### CORS Protection
- ✅ Only allowed origins
- ✅ Environment-based configuration
- ✅ Preflight request handling

### Rate Limiting
- ✅ 100 requests/minute (default API)
- ✅ 5 attempts/5 minutes (login)
- ✅ 10 uploads/hour

### Authentication
- ✅ NextAuth.js (server-side sessions)
- ✅ Password hashing (bcryptjs)
- ✅ Session tokens
- ✅ Password reset tokens

### Data Protection
- ✅ SQL Injection prevention (Prisma)
- ✅ XSS protection (Next.js)
- ✅ CSRF protection
- ✅ Environment variable validation

---

## 📊 MONITORING

### Supabase
- Dashboard: `https://supabase.com/dashboard/project/YOUR_PROJECT_ID`
- Check:
  - Database usage
  - Connection counts
  - Recent errors

### Render
- Dashboard: `https://render.com/dashboard`
- Check:
  - Deploy logs
  - Service health
  - CPU/Memory usage

---

## 🆘 TROUBLESHOOTING

### Error: "relation 'users' does not exist"
```bash
# Solution:
npx prisma db push --force-reset
```

### Error: "NEXTAUTH_SECRET is not set"
```bash
# Solution:
openssl rand -base64 32
# Copy output to .env.local NEXTAUTH_SECRET
```

### Error: "Email not sending"
- Check SMTP credentials
- For Gmail: verify App Password (not regular password)
- Check spam folder
- Review Supabase logs

### Error: "Connection refused"
- Verify DATABASE_URL
- Check Supabase Status (dashboard)
- Verify network access in Supabase settings

### Error: "Build fails on Render"
```bash
# Check logs:
# Render → Logs → Build Logs

# Common fixes:
1. npx prisma generate
2. npm ci (instead of npm install)
3. Delete .next folder locally, rebuild
```

---

## 📝 WHAT'S CHANGED FROM ORIGINAL

### ✂️ Removed
- 788 documentation files (kept essentials)
- 89 HTML demo files
- 13 shell scripts (docker-start.sh, etc.)
- 20+ utility scripts (check-*.js, add-*.js)
- Local PostgreSQL Docker setup

### ✅ Added
- Supabase PostgreSQL integration
- Rate limiting middleware
- Improved CORS security
- NextAuth session management
- Health check endpoint
- Render deployment config
- Environment validation

### 🔧 Fixed
- CORS bypass vulnerability
- Session management (client-side → server-side)
- Missing error handling
- Database connection pooling
- Rate limiting for brute force

---

## 🎉 READY TO GO!

Aplikacioni tani:
- ✅ Uses Supabase (managed PostgreSQL)
- ✅ Deployed on Render (auto-scaling)
- ✅ Secure authentication
- ✅ Rate limiting
- ✅ Email notifications
- ✅ Zero-downtime deployments

**Questions?** Check render.com docs or supabase.com support
