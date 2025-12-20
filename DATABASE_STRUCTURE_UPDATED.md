# 📊 Struktura e Databazës - Pastro.com (Përditësuar)

## 🎯 Kërkesat Kryesore

1. ✅ **Kur krijohet user → ruhet në PostgreSQL me role USER**
2. ✅ **1 user mund të regjistrojë vetëm 1 kompani**
3. ✅ **Useri mbetet USER edhe pas regjistrimit të kompanisë - role nuk ndryshon**
4. ✅ **Useri mund të switch midis profilit personal (PERSONAL) dhe profilit të kompanisë (COMPANY)**
5. ✅ **Kompania ruhet tek useri dhe kërkon pagesë mujore për regjistrim**
6. ✅ **Kur krijohet kompania, emri i kompanisë ruhet tek useri dhe activeProfile vendoset në COMPANY**

---

## 📋 Struktura e Tabelave

### 1. Tabela `users` (Përdoruesit)

**Fushat kryesore:**
- `id` - Primary Key (String, CUID)
- `email` - Unique, përdoret për login
- `password` - Hash me bcrypt
- `firstName`, `lastName`, `fullName` - Emri i plotë
- `role` - ADMIN, COMPANY, ose USER (**mbetet USER edhe pas regjistrimit të kompanisë**)
- `companyName` - **Emri i kompanisë (nëse ka regjistruar kompani)**
- `activeProfile` - **PERSONAL ose COMPANY** (përcakton nëse useri është në profil personal apo kompani)
- `createdAt`, `updatedAt` - Timestamps

**Prisma Schema:**
```prisma
model User {
  id                  String               @id @default(cuid())
  email               String               @unique
  password            String
  firstName           String?
  lastName            String?
  fullName            String?
  role                UserRole             @default(USER)
  companyName         String?              // Emri i kompanisë ruhet këtu
  activeProfile       ActiveProfile        @default(PERSONAL) // Profil aktiv
  createdAt           DateTime             @default(now())
  updatedAt           DateTime             @updatedAt
  company             Company?
  // ... relations
}
```

**Pikat kryesore:**
- ✅ `role` **mbetet USER** edhe pas regjistrimit të kompanisë
- ✅ `activeProfile` përdoret për të trackuar nëse useri është në profil personal apo kompani
- ✅ `companyName` ruhet për akses të shpejtë pa JOIN

---

### 2. Tabela `companies` (Kompanitë)

**Fushat kryesore:**
- `id` - Primary Key
- `userId` - Foreign Key → `users.id` (UNIQUE - garanton 1 kompani për user)
- `name` - Emri i kompanisë
- `description` - Përshkrimi
- `phone` - Telefoni
- `status` - PENDING, APPROVED, REJECTED
- `isActive` - Nëse kompania është aktive
- `createdAt`, `updatedAt` - Timestamps
- `subscription` - Relacion me Subscription (one-to-one)

**Prisma Schema:**
```prisma
model Company {
  id              String           @id @default(cuid())
  userId          String           @unique
  name            String
  description     String?
  phone           String
  logo            String?
  isActive        Boolean          @default(true)
  status          CompanyStatus    @default(PENDING)
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
  user            User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  subscription    Subscription?    // Abonimi i kompanisë
  // ... relations
}
```

**Pikat kryesore:**
- ✅ `userId` është UNIQUE - garanton 1 kompani për user
- ✅ Kompania lidhet me Subscription për pagesën mujore

---

### 3. Tabela `subscriptions` (Abonimet)

**Fushat kryesore:**
- `id` - Primary Key
- `companyId` - Foreign Key → `companies.id` (UNIQUE - 1 subscription për kompani)
- `plan` - MONTHLY ose YEARLY
- `amount` - Shuma e paguar
- `status` - ACTIVE, EXPIRED, CANCELLED
- `startDate` - Data e fillimit
- `expiresAt` - Data e skadimit (30 ditë për MONTHLY, 365 për YEARLY)
- `paymentMethod` - Metoda e pagesës (credit_card, bank_transfer, etc.)
- `cardLast4` - 4 shifrat e fundit të kartës
- `createdAt`, `updatedAt` - Timestamps

**Prisma Schema:**
```prisma
model Subscription {
  id            String              @id @default(cuid())
  companyId     String              @unique
  plan          SubscriptionPlan    @default(MONTHLY)
  amount        Float               // Shuma e paguar
  status        SubscriptionStatus  @default(ACTIVE)
  startDate     DateTime            @default(now())
  expiresAt     DateTime            // Data e skadimit
  paymentMethod String?             // Metoda e pagesës
  cardLast4     String?             // 4 shifrat e fundit të kartës
  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt
  company       Company             @relation(fields: [companyId], references: [id], onDelete: Cascade)
}
```

**Pikat kryesore:**
- ✅ Çdo kompani ka një subscription (one-to-one)
- ✅ Subscription ruhet kur bëhet pagesa për regjistrimin e kompanisë
- ✅ Statusi mund të jetë ACTIVE, EXPIRED, ose CANCELLED

---

## 🔄 Flow i Regjistrimit

### Hapi 1: Regjistrimi i Userit

**API:** `POST /api/auth/register-user`

**Request:**
```json
{
  "firstName": "Valdrin",
  "lastName": "Qerimi",
  "email": "valdrin@example.com",
  "password": "123456"
}
```

**Procesi:**
1. ✅ Validim të dhënash me Zod
2. ✅ Kontroll nëse email ekziston
3. ✅ Hash password me bcrypt
4. ✅ Krijim user në databazë me `role: 'USER'` dhe `activeProfile: 'PERSONAL'`
5. ✅ `companyName` mbetet `null` (nuk ka kompani ende)

**Rezultati në databazë:**
```json
{
  "id": "clx123...",
  "email": "valdrin@example.com",
  "password": "$2a$10$...", // hashed
  "firstName": "Valdrin",
  "lastName": "Qerimi",
  "fullName": "Valdrin Qerimi",
  "role": "USER",  // ✅ Mbetet USER
  "activeProfile": "PERSONAL",  // ✅ Profil personal
  "companyName": null,  // ✅ Nuk ka kompani ende
  "createdAt": "2024-01-15T10:00:00Z"
}
```

---

### Hapi 2: Regjistrimi i Kompanisë

**API:** `POST /api/auth/register`

**Request:**
```json
{
  "userId": "clx123...",  // ✅ ID e userit të kyçur
  "companyName": "Kompania Demo Pastrimi",
  "phone": "+38344123456",
  "description": "Kompani profesionale pastrimi",
  "cities": ["city-id-1", "city-id-2"],
  "services": [
    { "serviceId": "service-id-1", "price": 50.00 },
    { "serviceId": "service-id-2", "price": 75.00 }
  ]
}
```

**Procesi:**
1. ✅ Kontroll nëse user ekziston
2. ✅ **Kontroll nëse user ka tashmë kompani** (nëse ka → error)
3. ✅ Krijim kompani në tabelën `companies`
4. ✅ **Update `users.companyName` me emrin e kompanisë**
5. ✅ **Update `users.activeProfile` në `COMPANY`**
6. ✅ **Mos ndrysho `role` - mbetet `USER`**
7. ✅ Shtim qyteteve dhe shërbimeve

**Rezultati në databazë:**

**Tabela `users`:**
```json
{
  "id": "clx123...",
  "email": "valdrin@example.com",
  "role": "USER",  // ✅ Mbetet USER - nuk ndryshon
  "activeProfile": "COMPANY",  // ✅ U vendos në COMPANY
  "companyName": "Kompania Demo Pastrimi",  // ✅ Emri i kompanisë
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

**Tabela `companies`:**
```json
{
  "id": "cly456...",
  "userId": "clx123...",  // ✅ Lidhje me user
  "name": "Kompania Demo Pastrimi",
  "phone": "+38344123456",
  "description": "Kompani profesionale pastrimi",
  "status": "APPROVED",  // Auto-approved nëse ka qytete dhe shërbime
  "createdAt": "2024-01-15T11:00:00Z"
}
```

---

### Hapi 3: Pagesa për Regjistrimin e Kompanisë

**API:** `POST /api/company/subscription`

**Request:**
```json
{
  "companyId": "cly456...",
  "amount": 5.00,
  "paymentMethod": "credit_card",
  "cardLast4": "1234",
  "plan": "MONTHLY"
}
```

**Procesi:**
1. ✅ Kontroll nëse kompania ekziston
2. ✅ Nëse ka subscription të vjetër, vendos statusin në CANCELLED
3. ✅ Krijo subscription të re me status ACTIVE
4. ✅ Llogarit `expiresAt` (30 ditë për MONTHLY, 365 për YEARLY)

**Rezultati në databazë:**

**Tabela `subscriptions`:**
```json
{
  "id": "clz789...",
  "companyId": "cly456...",
  "plan": "MONTHLY",
  "amount": 5.00,
  "status": "ACTIVE",
  "startDate": "2024-01-15T11:00:00Z",
  "expiresAt": "2024-02-15T11:00:00Z",  // 30 ditë më vonë
  "paymentMethod": "credit_card",
  "cardLast4": "1234",
  "createdAt": "2024-01-15T11:00:00Z"
}
```

---

### Hapi 4: Switch midis Profilit Personal dhe Kompanisë

**API:** `POST /api/user/switch-profile`

**Request:**
```json
{
  "userId": "clx123...",
  "profile": "PERSONAL"  // ose "COMPANY"
}
```

**Procesi:**
1. ✅ Kontroll nëse user ekziston
2. ✅ Nëse profile është COMPANY dhe useri nuk ka kompani → error
3. ✅ Update `users.activeProfile` në vlerën e dërguar

**Rezultati:**
```json
{
  "success": true,
  "message": "Profil u ndryshua në Personal",
  "user": {
    "id": "clx123...",
    "email": "valdrin@example.com",
    "activeProfile": "PERSONAL",  // ✅ U përditësua
    "company": {
      "id": "cly456...",
      "name": "Kompania Demo Pastrimi",
      "status": "APPROVED"
    }
  }
}
```

---

## 🔒 Garancitë për "1 User = 1 Kompani"

### 1. Në nivel të databazës:
```prisma
model Company {
  userId String @unique  // ✅ UNIQUE constraint
  // ...
}
```

Kjo garanton që në databazë, çdo `userId` mund të ketë vetëm një kompani.

### 2. Në nivel të API:
```typescript
// Në /api/auth/register
if (user.company) {
  return NextResponse.json(
    { error: 'Ju keni një kompani tashmë. Një përdorues mund të ketë vetëm një kompani.' },
    { status: 400 }
  )
}
```

---

## 📌 API Endpoints

### 1. Regjistrimi i Userit
- **POST** `/api/auth/register-user` - Regjistron user të ri me role USER

### 2. Regjistrimi i Kompanisë
- **POST** `/api/auth/register` - Regjistron kompani për user të kyçur
  - Mos ndryshon role (mbetet USER)
  - Vendos activeProfile në COMPANY
  - Ruaj companyName tek useri

### 3. Subscription/Payment
- **POST** `/api/company/subscription` - Krijo subscription për kompani
- **GET** `/api/company/subscription?companyId=...` - Merr subscription për kompani

### 4. Switch Profile
- **POST** `/api/user/switch-profile` - Switch midis PERSONAL dhe COMPANY
- **GET** `/api/user/switch-profile?userId=...` - Merr profilin aktiv

---

## ✅ Përmbledhje

1. ✅ **User regjistrohet** → Ruhet në `users` me `role: 'USER'`, `activeProfile: 'PERSONAL'`, `companyName: null`
2. ✅ **User regjistron kompani** → 
   - Krijon rekord në `companies`
   - **Update `users.companyName` me emrin e kompanisë**
   - **Update `users.activeProfile` në `COMPANY`**
   - **Mos ndrysho `role` - mbetet `USER`**
3. ✅ **User bën pagesë** → Krijo subscription në `subscriptions` me status ACTIVE
4. ✅ **User switch profile** → Update `users.activeProfile` në PERSONAL ose COMPANY
5. ✅ **1 user = 1 kompani** → Garantuar me `@unique` constraint dhe kontroll në API

---

## 🎯 Avantazhet e Kësaj Strukture

1. ✅ **Ndarje e qartë** - Useri mbetet USER, por mund të ketë kompani
2. ✅ **Switch i lehtë** - activeProfile përdoret për të trackuar profil aktiv
3. ✅ **Subscription tracking** - Pagesat ruhen në databazë
4. ✅ **E sigurt** - `@unique` constraint garanton 1 kompani për user
5. ✅ **E lehtë për query** - `SELECT companyName, activeProfile FROM users WHERE id = ?`

---

## 📌 Shembull Query

**Marrja e të dhënave të plota për një user:**
```typescript
const user = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    company: {
      include: {
        subscription: true
      }
    }
  }
})

// Rezultati:
// {
//   id: "clx123...",
//   email: "valdrin@example.com",
//   role: "USER",  // ✅ Mbetet USER
//   activeProfile: "COMPANY",  // ✅ Profil aktiv
//   companyName: "Kompania Demo Pastrimi",
//   company: {
//     id: "cly456...",
//     name: "Kompania Demo Pastrimi",
//     status: "APPROVED",
//     subscription: {
//       id: "clz789...",
//       plan: "MONTHLY",
//       amount: 5.00,
//       status: "ACTIVE",
//       expiresAt: "2024-02-15T11:00:00Z"
//     }
//   }
// }
```

