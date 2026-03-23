# 🎓 Sistema de Gestión de Aprendices (GIA) - SENA

Aplicativo web completo para la gestión integral de aprendices, fichas, instructores y seguimiento académico-disciplinario.

## 📋 Características

- **Gestión de Aprendices:** CRUD completo, perfil con historial
- **Fichas/Grupos:** Seguimiento por grupo con KPIs
- **Novedades:** Registro académico y disciplinario
- **Comités:** Creación, citaciones (PDF), ejecución y actas
- **Inasistencias:** Control automático de alertas (3+ consecutivas, 5+ discontinuas)
- **Medidas:** Formativas y disciplinarias (Acuerdo 007/009)
- **Planes de Mejoramiento:** Actividades, criterios, evidencias
- **Alertas:** Sistema automático de alertas por riesgo de deserción
- **Dashboard:** KPIs, estadísticas, semaforización
- **Reportes:** Exportación de datos en Excel
- **Autenticación:** JWT + roles (Admin, Coordinador, Líder Ficha, Instructor, Bienestar)

---

## 🛠 Stack Tecnológico

### Backend
- **Node.js** 18+
- **Express.js** - Framework web
- **PostgreSQL** (Neon) - Base de datos
- **Sequelize** - ORM
- **JWT** - Autenticación
- **pdfkit** - Generación de PDFs

### Frontend
- **React** 18
- **Vite** - Build tool
- **Tailwind CSS** - Estilos
- **Axios** - HTTP client
- **React Router** - Navegación

### Deployment
- **Backend:** Railway/Render
- **Frontend:** Vercel
- **Database:** Neon PostgreSQL

---

## 📦 Instalación

### 1. Clonar el repositorio

```bash
cd gestion-aprendices
```

### 2. Configurar Backend

```bash
cd backend
npm install

# Crear .env basado en .env.example
cp .env.example .env
```

Editar `.env` con tus datos:
```
DATABASE_URL=postgresql://user:password@host:5432/db
DB_PASSWORD=tu_password
JWT_SECRET=tu_super_secreto_largo_aqui
```

### 3. Crear Base de Datos

```bash
# Opción A: Desde PostgreSQL directamente
psql -U postgres -d postgres -f database/schema.sql

# Opción B: Desde Neon (ya en la nube)
# Copiar contenido de schema.sql en el editor SQL de Neon
```

### 4. Iniciar Backend

```bash
# En desarrollo (con nodemon)
npm run dev

# En producción
npm start
```

Backend disponible en: `http://localhost:5000`

### 5. Configurar Frontend

```bash
cd ../frontend
npm install

# Crear .env basado en .env.example
cp .env.example .env
```

Editar `.env`:
```
VITE_API_URL=http://localhost:5000/api
```

### 6. Iniciar Frontend

```bash
npm run dev
```

Frontend disponible en: `http://localhost:5173`

---

## 🔐 Autenticación

### Usuario Admin Inicial
- **Email:** `admin@gestion-aprendices.local`
- **Password:** `admin123` (⚠️ Cambiar en producción)

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gestion-aprendices.local","password":"admin123"}'
```

Respuesta:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGc...",
    "usuario": {
      "id": 1,
      "email": "admin@gestion-aprendices.local",
      "nombre": "Administrador",
      "rol": "admin"
    }
  }
}
```

---

## 📡 API Endpoints

### Autenticación
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Renovar token
- `GET /api/auth/me` - Datos del usuario actual

### Aprendices (Próximamente)
- `GET /api/aprendices` - Listar
- `GET /api/aprendices/:id` - Detalle
- `POST /api/aprendices` - Crear
- `PUT /api/aprendices/:id` - Editar
- `GET /api/aprendices/:id/historial` - Timeline completo

### Grupos (Próximamente)
- `GET /api/grupos` - Listar fichas
- `GET /api/grupos/:id` - Detalle
- `GET /api/grupos/:id/dashboard` - KPIs de la ficha

### Novedades (Próximamente)
- `GET /api/novedades`
- `POST /api/novedades`
- `GET /api/aprendices/:id/novedades`

---

## 🗂️ Estructura del Proyecto

```
gestion-aprendices/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── env.js
│   │   ├── models/
│   │   │   └── Usuario.js
│   │   ├── routes/
│   │   │   └── auth.js
│   │   ├── controllers/
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── services/ (lógica de negocio)
│   │   ├── utils/ (helpers, PDF, etc)
│   │   └── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── database/
│   └── schema.sql
│
└── README.md
```

---

## 🚀 Despliegue

### Backend en Railway

1. Crear cuenta en [Railway](https://railway.app)
2. Conectar repositorio GitHub
3. Crear servicio PostgreSQL
4. Crear servicio Node.js
5. Configurar variables de entorno
6. Deploy

### Frontend en Vercel

1. Crear cuenta en [Vercel](https://vercel.com)
2. Conectar repositorio GitHub
3. Importar proyecto `frontend`
4. Configurar env vars: `VITE_API_URL=https://api.ejemplo.com`
5. Deploy automático

### Base de Datos en Neon

1. Crear cuenta en [Neon](https://neon.tech)
2. Crear proyecto PostgreSQL
3. Obtener `DATABASE_URL`
4. Ejecutar `schema.sql` desde SQL editor
5. Usar connection string en Railway

---

## 📊 Lógica de Negocio

### Alertas Automáticas de Inasistencias
- **3 consecutivas** → Alerta ROJA
- **5 discontinuas** → Alerta ROJA

### Reglamento Disciplinario
- **Antes 24/11/2024** → Acuerdo 007
- **Después 24/11/2024** → Acuerdo 009

### Flujo de Comité
1. Registrar novedad
2. Sistema crea comité automáticamente
3. Generar citaciones (PDF)
4. Ejecutar comité (conclusiones)
5. Generar acta (PDF)
6. Crear medidas
7. Plan de mejoramiento (si aplica)

---

## 👥 Roles y Permisos

| Rol | Aprendices | Comités | Medidas | Reportes |
|-----|-----------|---------|---------|----------|
| **Admin** | CRUD | CRUD | CRUD | Todos |
| **Coordinador** | R | CRUD | R | Síntesis |
| **Líder Ficha** | Su ficha | Su ficha | Su ficha | Su ficha |
| **Instructor** | Ver | - | - | - |
| **Bienestar** | Ver | Ver | CRUD | Medidas |

---

## 🧪 Testing

### Probar API con Postman
1. Importar colección: `postman_collection.json` (próximamente)
2. Configurar ambiente con `BASE_URL`
3. Login y copiar token
4. Probar endpoints

### Frontend
```bash
cd frontend
npm run dev
# Acceder a http://localhost:5173
```

---

## 📝 Licencia

MIT © 2024

---

## 📞 Soporte

Para reportar bugs o solicitar features:
- Crear issue en el repositorio
- Email: soporte@gestion-aprendices.local

---

**Última actualización:** Marzo 2024
