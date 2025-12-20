# 🧪 Udhëzues për Testimin e API Endpoints

## ✅ Ndryshimet e Aplikuara

- ✅ Prisma schema u përditësua me sukses
- ✅ Tabelat e reja (`subscriptions`, `activeProfile` tek `users`) janë krijuar
- ✅ API endpoints janë gati për testim

---

## 🚀 Si të Testoni API-t

### Metoda 1: Përdorimi i Script-it Automatik

```bash
# Ekzekuto script-in e testit
./test-api.sh
```

Ky script do të:
1. Aplikojë ndryshimet në Prisma (nëse është e nevojshme)
2. Kontrollojë nëse serveri është aktiv
3. Ekzekutojë të gjitha testet e API endpoints

### Metoda 2: Testim Manual me Node.js

```bash
# Shto Node.js në PATH
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"

# Ekzekuto testet
node test-api-endpoints.js
```

### Metoda 3: Testim me cURL

#### 1. Regjistrimi i Userit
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

#### 2. Regjistrimi i Kompanisë
```bash
# Zëvendëso USER_ID me ID-në e userit të krijuar më parë
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "companyName": "Test Company",
    "phone": "+38344123456",
    "description": "Kompani test",
    "cities": ["city-id-1"],
    "services": [
      {"serviceId": "service-id-1", "price": 50.00}
    ]
  }'
```

#### 3. Krijo Subscription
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

#### 4. Switch Profile
```bash
# Zëvendëso USER_ID me ID-në e userit
curl -X POST http://localhost:3000/api/user/switch-profile \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "profile": "COMPANY"
  }'
```

#### 5. Merr Active Profile
```bash
curl http://localhost:3000/api/user/switch-profile?userId=USER_ID
```

---

## 📋 API Endpoints të Reja

### 1. `/api/company/subscription`
- **POST** - Krijo subscription për kompani
- **GET** - Merr subscription për kompani (`?companyId=...`)

### 2. `/api/user/switch-profile`
- **POST** - Switch midis PERSONAL dhe COMPANY
- **GET** - Merr profilin aktiv (`?userId=...`)

### 3. `/api/auth/register` (Përditësuar)
- **POST** - Regjistron kompani për user të kyçur
- Tani **nuk ndryshon role** (mbetet USER)
- Vendos `activeProfile` në COMPANY
- Ruan `companyName` tek useri

---

## 🔍 Çfarë Teston Script-i

1. ✅ **Regjistrimi i Userit** - Krijon user të ri me role USER
2. ✅ **Marrja e Qyteteve** - Merr listën e qyteteve
3. ✅ **Marrja e Shërbimeve** - Merr listën e shërbimeve
4. ✅ **Regjistrimi i Kompanisë** - Regjistron kompani për user
5. ✅ **Krijimi i Subscription** - Krijo subscription me pagesë
6. ✅ **Marrja e Subscription** - Merr detajet e subscription
7. ✅ **Switch Profile në PERSONAL** - Ndryshon profil aktiv
8. ✅ **Switch Profile në COMPANY** - Ndryshon profil aktiv
9. ✅ **Marrja e Active Profile** - Merr profilin aktiv

---

## ⚠️ Kërkesat Para Testimit

1. **Serveri Next.js duhet të jetë aktiv:**
   ```bash
   npm run dev
   # ose
   export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"
   npm run dev
   ```

2. **Databaza PostgreSQL duhet të jetë e konfiguruar:**
   - Kontrollo `.env` file për `DATABASE_URL`
   - Sigurohu që PostgreSQL është duke punuar

3. **Prisma Client duhet të jetë i gjeneruar:**
   ```bash
   npx prisma generate
   ```

---

## 🐛 Troubleshooting

### Problemi: "Serveri nuk është aktiv"
**Zgjidhja:**
```bash
# Nis serverin
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"
npm run dev
```

### Problemi: "Database connection failed"
**Zgjidhja:**
- Kontrollo `.env` file për `DATABASE_URL`
- Sigurohu që PostgreSQL është duke punuar
- Testo lidhjen: `npx prisma db push`

### Problemi: "Prisma Client not generated"
**Zgjidhja:**
```bash
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"
npx prisma generate
```

---

## 📊 Rezultatet e Pritura

Pas ekzekutimit të testit, duhet të shihni:
- ✅ User u regjistrua me sukses
- ✅ Kompania u regjistrua me sukses
- ✅ Subscription u krijua me sukses
- ✅ Switch profile funksionon
- ✅ Active profile është i saktë

---

## 🎯 Hapat e Ardhshëm

Pas testimit të suksesshëm:
1. Integro API-t në frontend
2. Shto UI për switch profile
3. Shto UI për subscription/payment
4. Testo në mjedisin e production

