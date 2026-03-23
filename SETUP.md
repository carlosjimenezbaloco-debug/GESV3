# 🚀 Guía de Instalación y Ejecución

## Sprint 1: Foundation ✓

Este documento describe cómo configurar y ejecutar el sistema en desarrollo.

---

## 📦 Requisitos Previos

- **Node.js** 18+ ([Descargar](https://nodejs.org))
- **PostgreSQL** 13+ o **Neon** (cloud)
- **Git** (opcional)

---

## 1️⃣ Clonar/Descargar el Proyecto

```bash
cd gestion-aprendices
```

---

## 2️⃣ Configurar Base de Datos

### Opción A: PostgreSQL Local

```bash
# Crear BD (como superuser)
createdb gestion_aprendices

# Ejecutar schema
psql -U postgres -d gestion_aprendices -f database/schema.sql
```

### Opción B: Neon (Cloud)

1. Ir a [Neon.tech](https://neon.tech)
2. Crear cuenta y proyecto
3. Copiar **Connection String**
4. Guardar en `.env` como `DATABASE_URL`

---

## 3️⃣ Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Crear .env basado en .env.example
cp .env.example .env
```

**Editar `backend/.env`:**

```env
# Si usas PostgreSQL local:
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gestion_aprendices
DB_USER=postgres
DB_PASSWORD=tu_password

# Si usas Neon (DATABASE_URL incluye todo):
DATABASE_URL=postgresql://user:password@host/dbname

# JWT (generar algo seguro)
JWT_SECRET=tu_super_secreto_muy_largo_aqui_minimo_32_chars

PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

## 4️⃣ Iniciar Backend

```bash
# Terminal 1: Desde carpeta backend/
npm run dev

# Deberías ver:
# ✓ Conexión a BD establecida correctamente
# ✓ Servidor iniciado en http://localhost:5000
```

**Probar API:**

```bash
curl http://localhost:5000/api/health

# Respuesta esperada:
# {"status":"ok","timestamp":"2024-03-23T..."}
```

---

## 5️⃣ Configurar Frontend

```bash
cd ../frontend

# Instalar dependencias
npm install

# Crear .env
cp .env.example .env
```

**Editar `frontend/.env`:**

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6️⃣ Iniciar Frontend

```bash
# Terminal 2: Desde carpeta frontend/
npm run dev

# Deberías ver:
# VITE v5.0.8  ready in 245 ms
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help
```

---

## 7️⃣ Login y Prueba

1. Abrir [http://localhost:5173](http://localhost:5173)
2. Login con:
   - **Email:** `admin@gestion-aprendices.local`
   - **Password:** `admin123`

3. Deberías ver el Dashboard

---

## ✅ Testing Rápido

### Backend (Postman / curl)

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@gestion-aprendices.local",
    "password":"admin123"
  }'
```

**Me (get user info):**
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Health check:**
```bash
curl http://localhost:5000/api/health
```

### Frontend

- ✓ Página de login carga
- ✓ Login con credenciales correctas → Dashboard
- ✓ Logout → Vuelve a login
- ✓ Token se guarda en localStorage

---

## 🐛 Troubleshooting

### Error: "Cannot find module 'sequelize'"
```bash
cd backend
npm install
```

### Error: "Connection refused" (Base de datos)
```bash
# Verificar que PostgreSQL está ejecutándose
psql -U postgres -l

# O si usas Neon, verificar DATABASE_URL
```

### Error: "CORS error"
- Verificar `FRONTEND_URL` en `backend/.env`
- Debe coincidir con URL del frontend

### Frontend muestra blank page
- Abrir DevTools (F12)
- Verificar en Console si hay errores
- Verificar `VITE_API_URL` en `frontend/.env`

---

## 📁 Estructura Final

```
gestion-aprendices/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── app.js
│   ├── .env (⚠️ CREAR)
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env (⚠️ CREAR)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── database/
│   └── schema.sql
│
└── README.md
```

---

## 📝 Próximos Pasos (Sprint 2)

- [ ] Crear modelos Sequelize (Aprendices, Grupos, etc)
- [ ] CRUD endpoints para Aprendices
- [ ] Página de Aprendices en Frontend
- [ ] Tabla inteligente con filtros

---

## 🆘 Ayuda

Si algo no funciona:

1. Verificar console del navegador (F12)
2. Verificar logs del backend (terminal)
3. Verificar archivos `.env`
4. Limpiar `node_modules` y reinstalar:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

**¡Listo para desarrollar!** 🎉
