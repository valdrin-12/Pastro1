# 🧪 Si të Testoni API-t Tani

## ✅ Çfarë është Bërë

1. ✅ **Prisma Schema u përditësua** - Tabelat e reja janë krijuar në databazë
2. ✅ **API Endpoints janë gati** - Të gjitha API-t e reja janë krijuar
3. ✅ **Test Scripts janë gati** - Mund të testoni me script ose manual

---

## 🚀 Hapi 1: Nis Serverin

**Nëse keni npm në PATH:**
```bash
npm run dev
```

**Nëse nuk keni npm në PATH (si në rastin tuaj):**
```bash
# Shto Node.js në PATH
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"

# Nis serverin
npm run dev
```

Serveri do të hapet në `http://localhost:3000`

---

## 🧪 Hapi 2: Testo API-t

### Opsioni A: Përdor Script-in Automatik

```bash
# Shto Node.js në PATH
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"

# Ekzekuto script-in
./test-api.sh
```

### Opsioni B: Testo Manualisht

```bash
# Shto Node.js në PATH
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"

# Ekzekuto testet
node test-api-endpoints.js
```

### Opsioni C: Testo me Browser/Postman

Hap browser dhe shko te:
- `http://localhost:3000/api/cities` - Për të parë qytetet
- `http://localhost:3000/api/services` - Për të parë shërbimet

---

## 📋 Testet që Do të Ekzekutohen

1. ✅ **Regjistrimi i Userit** 
   - POST `/api/auth/register-user`
   - Krijon user me role USER dhe activeProfile PERSONAL

2. ✅ **Regjistrimi i Kompanisë**
   - POST `/api/auth/register`
   - Regjistron kompani për user (role mbetet USER)
   - Vendos activeProfile në COMPANY

3. ✅ **Subscription/Payment**
   - POST `/api/company/subscription`
   - Krijo subscription me pagesë mujore

4. ✅ **Switch Profile**
   - POST `/api/user/switch-profile`
   - Switch midis PERSONAL dhe COMPANY

5. ✅ **Merr Active Profile**
   - GET `/api/user/switch-profile?userId=...`
   - Merr profilin aktiv të userit

---

## 🎯 Shembull i Plotë i Testit

### 1. Regjistro User
```bash
curl -X POST http://localhost:3000/api/auth/register-user \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "test123456"
  }'
```

**Rezultati i pritur:**
```json
{
  "success": true,
  "message": "Përdoruesi u regjistrua me sukses",
  "user": {
    "id": "clx123...",
    "email": "test@example.com",
    "role": "USER",
    "activeProfile": "PERSONAL"
  }
}
```

### 2. Regjistro Kompani
```bash
# Zëvendëso USER_ID me ID-në e userit të krijuar
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "companyName": "Test Company",
    "phone": "+38344123456",
    "description": "Kompani test",
    "cities": ["city-id-1"],
    "services": [{"serviceId": "service-id-1", "price": 50.00}]
  }'
```

**Rezultati i pritur:**
```json
{
  "success": true,
  "message": "Company registered successfully",
  "userId": "clx123..."
}
```

**Në databazë:**
- Useri ka `role: "USER"` (nuk ndryshon)
- Useri ka `activeProfile: "COMPANY"`
- Useri ka `companyName: "Test Company"`

### 3. Krijo Subscription
```bash
# Zëvendëso COMPANY_ID me ID-në e kompanisë
curl -X POST http://localhost:3000/api/company/subscription \
  -H "Content-Type: application/json" \
  -d '{
    "companyId": "COMPANY_ID",
    "amount": 5.00,
    "paymentMethod": "credit_card",
    "cardLast4": "1234",
    "plan": "MONTHLY"
  }'
```

**Rezultati i pritur:**
```json
{
  "success": true,
  "message": "Abonimi u regjistrua me sukses",
  "subscription": {
    "id": "clz789...",
    "plan": "MONTHLY",
    "amount": 5.00,
    "status": "ACTIVE",
    "expiresAt": "2024-02-15T11:00:00Z"
  }
}
```

### 4. Switch Profile
```bash
curl -X POST http://localhost:3000/api/user/switch-profile \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "profile": "PERSONAL"
  }'
```

**Rezultati i pritur:**
```json
{
  "success": true,
  "message": "Profil u ndryshua në Personal",
  "user": {
    "id": "clx123...",
    "activeProfile": "PERSONAL"
  }
}
```

---

## ✅ Kontrolli i Rezultateve

Pas testimit, kontrollo në databazë:

```bash
# Shto Node.js në PATH
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"

# Kontrollo userin
node -e 'const { PrismaClient } = require("@prisma/client"); const p = new PrismaClient(); p.user.findMany({ include: { company: { include: { subscription: true } } } }).then(users => { console.log("Users:", JSON.stringify(users, null, 2)); p.$disconnect(); });'
```

---

## 🎉 Gati për Testim!

Tani mund të:
1. Nisni serverin (`npm run dev`)
2. Ekzekutoni testet (`./test-api.sh` ose `node test-api-endpoints.js`)
3. Shikoni rezultatet në terminal

**Shënim:** Nëse keni probleme, kontrolloni `API_TESTING_GUIDE.md` për më shumë detaje.

