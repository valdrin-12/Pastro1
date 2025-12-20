# 📋 Komandat për Kërkimin e Të Dhënave në Terminal

## 🚀 Komanda Kryesore

```bash
export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH" && node query-db.js <komanda>
```

---

## 📝 Komandat e Disponueshme

### 1. Listo të gjithë përdoruesit
```bash
node query-db.js users
```

**Rezultati:** Listë e shkurtër me email, role, dhe nëse ka kompani

---

### 2. Shfaq detajet e një përdoruesi
```bash
node query-db.js user <email>
```

**Shembull:**
```bash
node query-db.js user valdrin3@gmail.com
```

**Rezultati:** Detajet e plota të përdoruesit, kompanisë, dhe subscription

---

### 3. Listo të gjithë kompanitë
```bash
node query-db.js companies
```

**Rezultati:** Listë e shkurtër me emër, status, user, dhe subscription

---

### 4. Shfaq detajet e një kompanie
```bash
node query-db.js company <id>
```

**Shembull:**
```bash
node query-db.js company cmjdhvdsr000g14cb7ypg1r56
```

**Rezultati:** Detajet e plota të kompanisë, qyteteve, dhe shërbimeve

---

### 5. Statistikat e përgjithshme
```bash
node query-db.js stats
```

**Rezultati:** 
- Total përdorues
- Përdorues me/pa kompani
- Total kompani
- Kompani sipas statusit
- Total subscription

---

## 🎯 Komandat e Shpejta

### Për të parë ndihmën:
```bash
node query-db.js
```

### Për të parë të gjithë përdoruesit:
```bash
node query-db.js users
```

### Për të parë një user specifik:
```bash
node query-db.js user valdrin3@gmail.com
```

### Për të parë statistikat:
```bash
node query-db.js stats
```

---

## 💡 Tips

1. **Shto PATH në .zshrc** për ta bërë më të lehtë:
   ```bash
   echo 'export PATH="/Users/valdrinqerimi/.nvm/versions/node/v24.11.0/bin:$PATH"' >> ~/.zshrc
   source ~/.zshrc
   ```

2. **Krijo alias** për komandën:
   ```bash
   echo 'alias query-db="node /Users/valdrinqerimi/Downloads/pastro-com-full/query-db.js"' >> ~/.zshrc
   source ~/.zshrc
   ```
   
   Pastaj mund të përdorësh:
   ```bash
   query-db users
   query-db user valdrin3@gmail.com
   ```

---

## 📊 Komandat e Tjera

### Për të parë 5 përdoruesit e fundit me detaje:
```bash
node view-user-company.js
```

### Për të parë një user specifik me detaje:
```bash
node check-user-company.js <email>
```

### Për të parë të gjithë përdoruesit (format i thjeshtë):
```bash
node list-all-users.js
```

