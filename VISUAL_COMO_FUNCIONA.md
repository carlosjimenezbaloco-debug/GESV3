# 🖼️ Cómo Funciona Visualmente

## El Sistema Completo

```
┌─────────────────────────────────────────────────────────────┐
│                         TU NAVEGADOR                        │
│                  (Lo que ves en pantalla)                   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  http://localhost:5173                             │   │
│  │                                                     │   │
│  │  [Login Page] → [Dashboard] → [Aprendices]        │   │
│  │                                                     │   │
│  │  ↑ React (Frontend)                               │   │
│  │  ↑ npm run dev en PowerShell 2                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                          ↕ (conexión)                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  http://localhost:5000/api                         │   │
│  │  (El servidor que responde)                        │   │
│  │                                                     │   │
│  │  ↑ Node.js + Express (Backend)                     │   │
│  │  ↑ npm run dev en PowerShell 1                    │   │
│  │                                                     │   │
│  │  Endpoints:                                         │   │
│  │  - /api/auth/login                                 │   │
│  │  - /api/aprendices (listar, crear, etc)          │   │
│  │  - /api/grupos (listar, crear, etc)              │   │
│  └─────────────────────────────────────────────────────┘   │
│                          ↕ (consultas SQL)                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │        PostgreSQL (Base de Datos Local)            │   │
│  │                                                     │   │
│  │  localhost:5432                                    │   │
│  │  Usuario: postgres                                 │   │
│  │  BD: gestion_aprendices                           │   │
│  │                                                     │   │
│  │  Tablas: usuarios, aprendices, grupos, etc...     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Flujo de un Login

```
1. User abre navegador → http://localhost:5173
   ↓
2. Ve página de LOGIN (React)
   ↓
3. Escribe email y contraseña
   ↓
4. Presiona "Iniciar Sesión"
   ↓
5. Frontend ENVÍA datos al Backend:
   POST http://localhost:5000/api/auth/login
   ↓
6. Backend RECIBE datos:
   - Busca usuario en BD
   - Verifica contraseña
   - Crea Token JWT
   ↓
7. Backend RESPONDE:
   {
     "success": true,
     "token": "eyJhbGc...",
     "usuario": { "id": 1, "nombre": "Admin", "rol": "admin" }
   }
   ↓
8. Frontend GUARDA token en localStorage
   ↓
9. Frontend REDIRIGE a Dashboard
   ↓
10. Listo! ✅
```

---

## Flujo de Listar Aprendices

```
1. User hace clic en "Aprendices"
   ↓
2. Frontend ejecuta useAprendices.listar()
   ↓
3. Frontend ENVÍA al Backend:
   GET http://localhost:5000/api/aprendices?search=&estado=&page=1
   + Authorization: Bearer TOKEN
   ↓
4. Backend RECIBE:
   - Extrae filtros
   - Busca en BD con WHERE clauses
   - Cuenta total de registros
   ↓
5. Backend RESPONDE:
   {
     "success": true,
     "data": [
       { "id": 1, "documento": "123", "nombre": "Juan", ... },
       { "id": 2, "documento": "456", "nombre": "María", ... }
     ],
     "pagination": { "total": 50, "page": 1, "pages": 5 }
   }
   ↓
6. Frontend MUESTRA tabla con datos
   ↓
7. Listo! ✅
```

---

## Las 2 Ventanas que Abres

### PowerShell 1: BACKEND (servidor)

```
PS C:\...> cd backend
PS C:\...> npm run dev

  ✓ Servidor iniciado en http://localhost:5000
  ✓ Conexión a BD establecida correctamente

[waiting for requests...]
[waiting for requests...]
[waiting for requests...]
```

**QUÉ PASA:**
- Escucha el puerto 5000
- Cuando Frontend pide datos, responde
- Guarda/obtiene datos de BD
- NUNCA CIERRES ESTA VENTANA mientras uses

---

### PowerShell 2: FRONTEND (interfaz)

```
PS C:\...> cd frontend
PS C:\...> npm run dev

  VITE v5.0.8  ready in 245 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

**QUÉ PASA:**
- Abre navegador automáticamente
- Escucha el puerto 5173
- Envía datos al Backend cuando necesita
- Si cierras, puedes volver a abrir http://localhost:5173

---

## Dónde se Guarda Todo

```
MEMORIA RAM (mientras ejecutas):
├── Backend corriendo (npm run dev)
├── Frontend corriendo (npm run dev)
└── Variables temporales

DISCO DURO (permanente):
C:\Users\carlo\Documents\GIA+2026\gestion-aprendices\
├── backend/          ← Código del servidor
├── frontend/         ← Código de lo que ves
├── database/         ← Estructura de tablas (schema.sql)
└── node_modules/     ← Librerías (se descarga con npm install)

BASE DE DATOS (permanente):
PostgreSQL en C:\Program Files\PostgreSQL\
├── Base de datos: gestion_aprendices
├── Tabla: usuarios
├── Tabla: aprendices
├── Tabla: grupos
└── ... (más tablas)
```

---

## Cómo se Comunican

### Forma 1: Frontend solicita datos

```
Frontend (React)                Backend (Express)
    |                                    |
    | GET /api/aprendices + Token      |
    |----------------------------------->|
    |                                    | SELECT * FROM aprendices
    |                                    | WHERE estado = 'activo'
    |                                    |
    | <--JSON con datos {data: [...]}---|
    |
    Muestra tabla
```

### Forma 2: Frontend envía datos

```
Frontend (React)              Backend (Express)
    |                               |
    | POST /api/aprendices         |
    | + datos nuevos               |
    |------------------------------>|
    |                               | INSERT INTO aprendices
    |                               | VALUES (...)
    |                               |
    | <--JSON confirmación {ok}-----|
    |
    Actualiza tabla
```

---

## Qué Ves en Cada Pantalla

### Pantalla 1: Login
```
┌──────────────────────────┐
│         GIA              │
│ Gestión de Aprendices    │
│                          │
│ Email:  [__________]     │
│ Contraseña: [______]     │
│                          │
│  [Iniciar Sesión]        │
└──────────────────────────┘
```

### Pantalla 2: Dashboard
```
┌────────────────────────────────────────┐
│ Dashboard                    [Cerrar]   │
├────────────────────────────────────────┤
│                                        │
│  [Aprendices en Riesgo: 24]           │
│  [Comités Activos: 5]                 │
│  [Medidas en Curso: 18]               │
│  [Tasa de Deserción: 3.2%]            │
│                                        │
│  Módulos:                             │
│  [👥 Aprendices] [📋 Fichas...]      │
│                                        │
└────────────────────────────────────────┘
```

### Pantalla 3: Aprendices
```
┌────────────────────────────────────────┐
│ Aprendices                  [+ Nuevo]   │
│ Total: 156 registros                   │
├────────────────────────────────────────┤
│ Buscar: [_________] Estado: [activo▼] │
├────────────────────────────────────────┤
│ Documento │ Nombre      │ Email       │
│-----------|-------------|-------------|
│ 1234567   │ Juan Pérez  │ juan@...    │
│ 7654321   │ María López │ maria@...   │
│ 1122334   │ Carlos Ruiz │ carlos@...  │
│                                        │
│ ◀ Página 1 de 16  Siguiente ▶          │
└────────────────────────────────────────┘
```

---

## Los 3 Archivos Más Importantes

### 1. `backend/.env` (Configuración)
```
# Aquí pones tu contraseña de PostgreSQL
DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/gestion_aprendices

# Contraseña del token (la puedes inventar)
JWT_SECRET=miSecreto123456789012345678901234
```

### 2. `database/schema.sql` (Estructura BD)
```sql
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  email VARCHAR UNIQUE,
  password_hash VARCHAR,
  nombre VARCHAR,
  rol VARCHAR
);

CREATE TABLE aprendices (
  id SERIAL PRIMARY KEY,
  documento VARCHAR UNIQUE,
  nombre VARCHAR,
  email VARCHAR,
  grupo_id INTEGER
);
...
```

### 3. `frontend/.env` (Config Frontend)
```
# No toques, ya está bien
VITE_API_URL=http://localhost:5000/api
```

---

## Resumen: Los 3 Pasos Mágicos

```
PASO 1: npm install en backend y frontend
        (Instala librerías necesarias)

PASO 2: Crear BD con schema.sql
        (Crea tabla donde se guardan datos)

PASO 3: npm run dev en 2 PowerShell
        (Ejecuta Backend + Frontend)

        ¡YA FUNCIONA!
```

---

## Si Algo Sale Mal

```
Error en Frontend:
├─ Recarga navegador (F5)
├─ Backend todavía no corriendo?
│  └─ Espera a que diga "Servidor iniciado"
└─ Borra carpeta node_modules y npm install

Error en Backend:
├─ PostgreSQL no corriendo?
│  └─ Abre PostgreSQL desde Inicio
├─ .env con contraseña equivocada?
│  └─ Edita backend/.env
└─ npm install fallido?
   └─ Borra node_modules y npm install de nuevo

Error en Base de Datos:
├─ BD no creada?
│  └─ Ejecuta psql y CREATE DATABASE
├─ Schema no ejecutado?
│  └─ Ejecuta schema.sql desde PowerShell
└─ Contraseña equivocada?
   └─ Revisa backend/.env
```

---

**¿Entiendes ahora cómo funciona todo junto?** 😊
