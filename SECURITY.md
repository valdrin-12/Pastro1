# 🔒 SECURITY.md - Security Practices

## Implemented Security Measures

### 1. **CORS Protection**
- ✅ Whitelist-based origin validation
- ✅ Environment-variable configuration
- ✅ Preflight request handling
- Location: `src/lib/cors.ts`, `src/middleware.ts`

### 2. **Rate Limiting**
- ✅ IP-based rate limiting
- ✅ Configurable limits per endpoint
- ✅ Auto-cleanup of expired entries
- Limits:
  - API: 100 req/minute
  - Auth: 5 attempts/5 minutes
  - Upload: 10/hour

Location: `src/lib/rate-limit.ts`

### 3. **Authentication**
- ✅ NextAuth.js (server-side sessions)
- ✅ Password hashing (bcryptjs)
- ✅ Secure session tokens
- ✅ Password reset tokens with expiration
- Location: `src/lib/auth-config.ts`

### 4. **Database Security**
- ✅ Prisma ORM (SQL injection prevention)
- ✅ Supabase managed PostgreSQL
- ✅ Connection pooling
- ✅ Row-level security (can be enabled)

### 5. **Input Validation**
- ✅ Zod schema validation
- ✅ Type checking
- ✅ Max length enforcement
- ✅ Email validation

### 6. **HTTP Security Headers**
- ✅ X-Content-Type-Options: nosniff
- ✅ X-Frame-Options: SAMEORIGIN
- ✅ X-XSS-Protection: 1; mode=block
- ✅ Referrer-Policy: strict-origin-when-cross-origin
- Location: `next.config.ts`

---

## 🚨 Critical Areas to Monitor

### Environment Variables
**NEVER commit:**
- `.env.local`
- Passwords
- API keys
- Secrets

**USE** `.gitignore` rules

### Database Access
**Rules:**
1. Only use `DIRECT_URL` for migrations
2. Use `DATABASE_URL` for pooled connections
3. Enable Row-Level Security in Supabase
4. Regular backups (automatic in Supabase)

### API Security
**Implement before production:**
1. API authentication (use NextAuth)
2. Rate limiting (already done)
3. Input validation (already done)
4. Output encoding (handled by Next.js)

### File Uploads
**Restrictions:**
1. File size limits
2. File type validation
3. Scan for malware (integrate ClamAV if needed)
4. Store outside web root

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] All `.env` variables set in Render/Supabase
- [ ] NEXTAUTH_SECRET is strong and unique
- [ ] ALLOWED_ORIGINS updated with production domain
- [ ] Email credentials verified
- [ ] Database backups enabled
- [ ] Render auto-deploy configured
- [ ] Rate limiting thresholds appropriate
- [ ] No hardcoded secrets in code
- [ ] HTTPS enforced on Render
- [ ] Security headers enabled

---

## 🛡️ For Production Deployment

### 1. **Enable Supabase Row-Level Security (RLS)**

```sql
-- Example: Only users can see their own data
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (id = auth.uid());
```

### 2. **Setup Email Authentication**
- Configure email templates in Supabase Auth
- Verify sender email address
- Enable email confirmations

### 3. **Monitor & Alert**
- Setup Supabase alerts (Metrics)
- Setup Render alerts (CPU, Memory)
- Review logs regularly

### 4. **Backup Strategy**
- Supabase: automated daily backups
- Test restore procedures
- Keep backup retention policy

### 5. **SSL/TLS**
- ✅ Automatically enabled on Render
- Certificates auto-renewed
- Redirect HTTP → HTTPS

---

## 📋 Vulnerability Disclosure

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. Email security details to: [your-email@example.com]
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact

---

## 🔄 Regular Security Reviews

Every 3 months:
- [ ] Update dependencies: `npm audit`
- [ ] Review Supabase logs for suspicious activity
- [ ] Check Render CPU/Memory usage
- [ ] Verify CORS whitelist is still correct
- [ ] Test password reset flow
- [ ] Test rate limiting
- [ ] Review user access logs

---

## 📚 Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)
- [Supabase Security](https://supabase.com/docs/guides/auth)
- [Render Security](https://render.com/docs/security)

---

## Questions?

- Supabase Support: https://supabase.com/support
- Render Support: https://support.render.com
- Next.js Discord: https://discord.gg/nextjs
