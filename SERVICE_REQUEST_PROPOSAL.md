# 📋 Propozim për Sistemin e Kërkesave të Shërbimit

## 🎯 Qëllimi
Kur një vizitor zgjedh "Shërbim vetëm nje dite", duhet të plotësojë një formë me detajet e kërkesës. Kjo kërkesë duhet të shikohet nga kompania dhe të krijojë një lidhje/kontratë midis përdoruesit dhe kompanisë.

---

## 📊 1. Struktura e Databazës

### Model i ri: `ServiceRequest`

```prisma
model ServiceRequest {
  id              String              @id @default(cuid())
  userId          String?              // User që bën kërkesën (mund të jetë null për vizitorë)
  companyId       String               // Kompania për të cilën është kërkesa
  serviceType     ServiceRequestType  @default(ONE_TIME) // ONE_TIME ose RECURRING
  status          RequestStatus       @default(PENDING)   // PENDING, ACCEPTED, REJECTED, COMPLETED, CANCELLED
  
  // Detajet e kërkesës
  preferredDate   DateTime?           // Data e preferuar
  preferredTime   String?              // Ora e preferuar (e.g., "09:00", "14:00")
  address         String               // Adresa e plotë
  city            String               // Qyteti
  numberOfRooms   Int?                 // Numri i dhomave/zonave
  serviceDetails  String?              // Detaje shtesë për shërbimin
  specialNotes    String?              // Komente të veçanta nga klienti
  
  // Kontakt
  clientName      String               // Emri i klientit
  clientEmail     String               // Email i klientit
  clientPhone     String               // Telefoni i klientit
  
  // Çmimi dhe pagesa
  estimatedPrice  Float?               // Çmimi i vlerësuar nga kompania
  finalPrice      Float?               // Çmimi përfundimtar
  paymentMethod   String?              // Metoda e pagesës (cash, card, bank transfer)
  paid            Boolean              @default(false)
  
  // Komunikim
  companyNotes    String?              // Shënime nga kompania
  clientRating    Int?                 // Vlerësimi nga klienti (1-5)
  clientReview    String?              // Komenti i klientit pas shërbimit
  
  // Timestamps
  createdAt       DateTime             @default(now())
  updatedAt       DateTime             @updatedAt
  acceptedAt      DateTime?            // Kur u pranua kërkesa
  completedAt     DateTime?            // Kur u përfundua shërbimi
  
  // Relations
  user            User?                @relation(fields: [userId], references: [id], onDelete: SetNull)
  company         Company              @relation(fields: [companyId], references: [id], onDelete: Cascade)
  
  @@map("service_requests")
}

enum ServiceRequestType {
  ONE_TIME      // Shërbim vetëm një ditë
  RECURRING     // Shërbim mujor/javor/ditor
}

enum RequestStatus {
  PENDING       // Duke pritur përgjigje nga kompania
  ACCEPTED      // Kompania e ka pranuar
  REJECTED      // Kompania e ka refuzuar
  IN_PROGRESS   // Shërbimi është duke u kryer
  COMPLETED     // Shërbimi u përfundua
  CANCELLED     // U anulua nga klienti ose kompania
}
```

### Përditësimi i modeleve ekzistuese:

```prisma
model User {
  // ... fushat ekzistuese
  serviceRequests ServiceRequest[]    // Kërkesat e bëra nga ky user
}

model Company {
  // ... fushat ekzistuese
  serviceRequests ServiceRequest[]    // Kërkesat për këtë kompani
}
```

---

## 📝 2. Forma për Kërkesë (Frontend)

### Fushat e Formës:

1. **Informacione Personale** (nëse nuk është i kyçur):
   - Emri i plotë *
   - Email *
   - Telefoni *

2. **Detajet e Shërbimit**:
   - Data e preferuar * (date picker)
   - Ora e preferuar * (time picker ose dropdown: "08:00", "09:00", "10:00", etj.)
   - Qyteti * (dropdown me qytetet e kompanisë)
   - Adresa e plotë * (textarea)
   - Numri i dhomave/zonave (input number)
   - Lloji i shërbimit të detajuar (checkbox ose multi-select):
     - Pastrim i dhomave
     - Pastrim i dritareve
     - Pastrim i banjës
     - Pastrim i kuzhinës
     - Pastrim i dyshemesë
     - Pastrim i mobiljeve
     - etj.

3. **Komente Shtesë**:
   - Mesazh/Komente (textarea opcionale)

4. **Kontrolli**:
   - Checkbox: "Pranoj kushtet dhe termet" *

### Dizajni i Formës:
- Modal ose faqe e veçantë
- Design modern dhe i pastër
- Validim në frontend dhe backend
- Loading state gjatë dërgimit
- Mesazh suksesi/error

---

## 🔄 3. Flow i Procesit

### Hapi 1: Vizitori zgjedh "Shërbim vetëm nje dite"
- Shfaqet forma e kërkesës (modal ose faqe e re)
- Forma merr automatikisht ID-në e kompanisë

### Hapi 2: Plotësimi i Formës
- Vizitori plotëson të gjitha fushat e detyrueshme
- Nëse është i kyçur, fushat e kontaktit plotësohen automatikisht
- Validim në real-time

### Hapi 3: Dërgimi i Kërkesës
- Kërkesa ruhet në databazë me status `PENDING`
- Email notifikim për kompaninë (opsional)
- Mesazh suksesi për vizitorin

### Hapi 4: Kompania shikon kërkesën
- Kompania kyqet në dashboard
- Shfaqet lista e kërkesave me status `PENDING`
- Kompania mund të:
  - Shohë detajet e plotë të kërkesës
  - Pranojë kërkesën (status → `ACCEPTED`)
  - Refuzojë kërkesën (status → `REJECTED`) me arsye
  - Vendosë çmimin e vlerësuar
  - Komunikojë me klientin

### Hapi 5: Klienti shikon statusin
- Nëse është i kyçur, mund të shohë statusin e kërkesës
- Notifikim email kur kompania pranon/refuzon

### Hapi 6: Përfundimi i Shërbimit
- Kompania shënon shërbimin si `COMPLETED`
- Klienti mund të vlerësojë dhe të lëshë koment

---

## 🛠️ 4. API Endpoints

### `POST /api/service-requests`
Krijon një kërkesë të re shërbimi.

**Request Body:**
```json
{
  "companyId": "cmi1q6w8b0009hyl9oth4nc3p",
  "serviceType": "ONE_TIME",
  "preferredDate": "2024-02-15",
  "preferredTime": "10:00",
  "address": "Rruga e Dardanëve, Nr. 15",
  "city": "Prishtina",
  "numberOfRooms": 3,
  "serviceDetails": "Pastrim i plotë i shtëpisë",
  "specialNotes": "Kërkoj që të mos përdoren produkte me klor",
  "clientName": "Valdrin Qerimi",
  "clientEmail": "valdrin@example.com",
  "clientPhone": "+38344123456"
}
```

**Response:**
```json
{
  "success": true,
  "request": {
    "id": "req123...",
    "status": "PENDING",
    "createdAt": "2024-01-20T10:00:00Z"
  }
}
```

### `GET /api/service-requests?companyId=xxx`
Merr të gjitha kërkesat për një kompani (për kompaninë e kyçur).

**Response:**
```json
{
  "requests": [
    {
      "id": "req123...",
      "status": "PENDING",
      "clientName": "Valdrin Qerimi",
      "preferredDate": "2024-02-15",
      "preferredTime": "10:00",
      "address": "Rruga e Dardanëve, Nr. 15",
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ]
}
```

### `GET /api/service-requests?userId=xxx`
Merr të gjitha kërkesat e një përdoruesi (për përdoruesin e kyçur).

### `PATCH /api/service-requests/[id]/status`
Përditëson statusin e kërkesës (ACCEPTED, REJECTED, COMPLETED, etj.).

**Request Body:**
```json
{
  "status": "ACCEPTED",
  "estimatedPrice": 50.00,
  "companyNotes": "Do të vijmë në orën e caktuar"
}
```

### `PATCH /api/service-requests/[id]/rating`
Vlerësimi dhe komenti i klientit pas përfundimit.

**Request Body:**
```json
{
  "rating": 5,
  "review": "Shërbim shumë i mirë, stafi profesional!"
}
```

---

## 📱 5. Faqet e Reja

### `service-request-form.html`
Forma për të plotësuar kërkesën. Mund të jetë:
- Modal që hapet pas zgjedhjes së opsionit
- Faqe e veçantë që hapet pas zgjedhjes

### `company-requests.html` (Dashboard për kompaninë)
- Lista e të gjitha kërkesave
- Filtra sipas statusit (PENDING, ACCEPTED, etj.)
- Detajet e secilës kërkesë
- Butonat për pranim/refuzim
- Forma për vendosjen e çmimit

### `my-requests.html` (Për përdoruesit e kyçur)
- Lista e kërkesave të përdoruesit
- Statusi i secilës kërkesë
- Mundësi për anulim (nëse statusi është PENDING)
- Forma për vlerësim pas përfundimit

---

## 💡 6. Sugjerime Shtesë

### A. Notifikime
- **Email për kompaninë**: Kur ka kërkesë të re
- **Email për klientin**: Kur kompania pranon/refuzon
- **SMS** (opsional): Për kërkesa urgjente

### B. Kalendari për Kompaninë
- Shfaqja e kërkesave në kalendar
- Mundësi për të parë disponueshmërinë
- Konfliktet e mundshme

### C. Chat/Mesazhe
- Komunikim direkt midis klientit dhe kompanisë
- Histori mesazhesh për çdo kërkesë

### D. Pagesa Online
- Integrim me stripe/paypal
- Pagesa e çmimit përfundimtar
- Faturë automatikisht

### E. Vlerësim dhe Recensione Publike
- Vlerësimi shfaqet në profilin e kompanisë
- Recensionet publike për kompaninë

### F. Raporte për Kompaninë
- Numri i kërkesave në muaj
- Të ardhurat totale
- Vlerësimi mesatar

### G. Sugjerime për Klientin
- Kompani të tjera nëse kompania refuzon
- Kompani të ngjashme bazuar në preferencat

---

## 🎨 7. Dizajni i Formës (Sugjerim)

### Layout:
```
┌─────────────────────────────────────┐
│  Kërkesë për Shërbim                │
│  [Kompania: Test Debug]             │
├─────────────────────────────────────┤
│                                     │
│  📅 Data e Preferuar: [____]       │
│  🕐 Ora e Preferuar: [____]         │
│  📍 Qyteti: [Dropdown]              │
│  🏠 Adresa: [Textarea]              │
│  🚪 Numri i dhomave: [__]           │
│                                     │
│  ✅ Llojet e Shërbimit:             │
│     ☐ Pastrim i dhomave             │
│     ☐ Pastrim i dritareve           │
│     ☐ Pastrim i banjës              │
│     ☐ Pastrim i kuzhinës            │
│                                     │
│  💬 Komente: [Textarea]             │
│                                     │
│  ☑ Pranoj kushtet dhe termet        │
│                                     │
│  [Anulo]  [Dërgo Kërkesën]         │
└─────────────────────────────────────┘
```

---

## 📋 8. Checklist për Implementim

- [ ] Krijo modelin `ServiceRequest` në Prisma
- [ ] Bëj `prisma db push` për të krijuar tabelën
- [ ] Krijo API endpoint për krijimin e kërkesës
- [ ] Krijo API endpoint për marrjen e kërkesave (për kompani dhe përdorues)
- [ ] Krijo API endpoint për përditësimin e statusit
- [ ] Krijo formën HTML për kërkesën
- [ ] Integro formën me modal-in e opsioneve
- [ ] Krijo faqen `company-requests.html` për kompaninë
- [ ] Krijo faqen `my-requests.html` për përdoruesit
- [ ] Shto validim në frontend dhe backend
- [ ] Shto notifikime email (opsional)
- [ ] Testo flow-in e plotë

---

## 🚀 9. Hapat e Parë për Implementim

1. **Shto modelin në Prisma schema**
2. **Krijo API endpoint për krijimin e kërkesës**
3. **Krijo formën HTML bazë**
4. **Integro formën me modal-in ekzistues**
5. **Krijo faqen për kompaninë për të parë kërkesat**

A dëshiron që të filloj me implementimin e këtyre hapave?

