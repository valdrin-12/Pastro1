# 🧹 Pastro.com - Portali i Shërbimeve të Pastrimit

Aplikacion web për lidhjen e klientëve me kompani profesionale pastrimi nëpër qytetet e Kosovës.

## 🚀 Quick Start

### Kërkesat
- Node.js 18+
- Git
- Supabase Account (https://supabase.com)
- Render Account (https://render.com)

### Setup Lokal

1. **Clone repository:**
```bash
git clone <repo-url>
cd pastro-com-full
npm install
```

2. **Setup environment variables (.env.local):**
```bash
# Supabase
DATABASE_URL="postgresql://user:password@db.supabase.co:5432/postgres"
DIRECT_URL="postgresql://user:password@db.supabase.co:5432/postgres"

# NextAuth
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Email (Gmail, SendGrid, ose Mailgun)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@pastro.com

# CORS
ALLOWED_ORIGINS=http://localhost:3000,https://pastro.com
```

3. **Push database schema:**
```bash
npx prisma db push
npx prisma db seed
```

4. **Start development:**
```bash
npm run dev
```

Aplikacioni do jetë në `http://localhost:3000`

## 📚 Dokumentacion

- **Prisma**: `prisma/schema.prisma`
- **API Routes**: `src/app/api/`
- **Components**: `src/components/`

## 🛠️ Teknologjitë

- **Next.js 15** - React framework
- **Supabase PostgreSQL** - Database
- **Prisma** - ORM
- **NextAuth.js** - Authentication
- **Tailwind CSS** - Styling
- **React Hook Form** - Forms
- **Zod** - Validation

## 🚀 Deployment në Render

1. Push në GitHub
2. Connect repo në Render.com
3. Add environment variables
4. Deploy!

Shih `DEPLOYMENT.md` për detaje

## 📝 License

MIT
