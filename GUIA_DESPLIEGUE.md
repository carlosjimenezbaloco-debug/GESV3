# Guía de Despliegue - GIA 2026

Esta guía te muestra cómo llevar tu aplicación desde tu computadora a internet usando GitHub, Vercel (frontend) y Neon (base de datos).

---

## Paso 1: Preparar archivos localmente

### 1.1 Crear archivo `.env` en el backend

En la carpeta `backend/`, crea un archivo llamado `.env` (sin extensión) y copia esto:

```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://usuario:password@host.neon.tech/nombre_db
JWT_SECRET=tu_secreto_muy_largo_y_aleatorio_aqui
FRONTEND_URL=https://tu-frontend.vercel.app
```

**No cierres este archivo aún**, lo necesitarás en pasos siguientes.

### 1.2 Crear archivo `.env` en el frontend

En la carpeta `frontend/`, crea un archivo llamado `.env`:

```
VITE_API_URL=https://tu-backend.railway.app/api
```

---

## Paso 2: Subir código a GitHub

### 2.1 Crear repositorio en GitHub

1. Ve a https://github.com/new
2. Nombre: `gestion-aprendices` (o similar)
3. Privado o Público (tu elección)
4. Click **Create repository**

### 2.2 Conectar tu código local

Abre PowerShell en la carpeta `gestion-aprendices` y ejecuta:

```powershell
git init
git add .
git commit -m "Inicial: Sprint 3 completado"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/gestion-aprendices.git
git push -u origin main
```

**Reemplaza `TU_USUARIO`** con tu nombre de usuario en GitHub.

---

## Paso 3: Configurar Neon PostgreSQL

### 3.1 Crear base de datos en Neon

1. Ve a https://console.neon.tech/
2. Crea un proyecto nuevo o usa uno existente
3. Haz clic en **SQL Editor** o **Databases**
4. Crea una nueva base de datos llamada `gestion_aprendices`

### 3.2 Obtener conexión

1. En Neon, ve a **Connection String**
2. Copia la URL (se ve así):
   ```
   postgresql://user:password@ep-xxx.neon.tech/gestion_aprendices
   ```
3. **Guárdala en un lugar seguro** (la necesitarás en pasos siguientes)

### 3.3 Ejecutar esquema de base de datos

1. En Neon, abre **SQL Editor**
2. Abre el archivo `database/schema.sql` en tu computadora
3. Copia TODO el contenido
4. Pégalo en el SQL Editor de Neon
5. Click **Execute** o presiona `Ctrl+Enter`

Verás que se crean las 18 tablas. Si todo sale bien, no hay errores.

---

## Paso 4: Desplegar Backend en Railway

Railway es donde corre tu servidor Node.js (Express).

### 4.1 Conectar GitHub a Railway

1. Ve a https://railway.app/
2. Click **New Project** → **Deploy from GitHub repo**
3. Selecciona el repositorio `gestion-aprendices`
4. Railway detectará automáticamente que es un proyecto Node.js

### 4.2 Configurar variables de entorno en Railway

En el panel de Railway:

1. Click en tu servicio (debería llamarse algo como `gestion-aprendices`)
2. Ve a **Variables**
3. Agrega estas variables:

| Variable | Valor |
|----------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `DATABASE_URL` | Pega aquí la URL de Neon del Paso 3.2 |
| `JWT_SECRET` | Escribe algo largo y aleatorio, ej: `abc123xyz789!@#$%^&*()` |
| `FRONTEND_URL` | `https://tu-frontend.vercel.app` (lo llenarás en Paso 5) |

4. Click **Deploy**

Railway automáticamente desplegará tu código cada vez que hagas `git push` a GitHub.

### 4.3 Obtener URL del backend

Una vez desplegado:

1. En Railway, ve a **Settings**
2. Busca **Domains**
3. Copia la URL (se ve así: `https://gestion-aprendices-production.up.railway.app`)
4. **Guárdala**, la necesitarás para el frontend

---

## Paso 5: Desplegar Frontend en Vercel

Vercel es donde corre tu React (la interfaz visual).

### 5.1 Conectar GitHub a Vercel

1. Ve a https://vercel.com/
2. Click **New Project**
3. Importa el repositorio `gestion-aprendices` desde GitHub
4. Vercel detectará que es un proyecto Vite

### 5.2 Configurar variables de entorno en Vercel

En el formulario de despliegue o en **Settings → Environment Variables**:

| Variable | Valor |
|----------|-------|
| `VITE_API_URL` | Pega aquí la URL del backend del Paso 4.3 |

Ejemplo:
```
VITE_API_URL=https://gestion-aprendices-production.up.railway.app/api
```

### 5.3 Desplegar

1. Click **Deploy**
2. Vercel compilará el código y lo subirá
3. Te dará una URL final (se ve así: `https://gestion-aprendices.vercel.app`)

**Guarda esta URL**, es la dirección de tu aplicación en internet.

### 5.4 Actualizar backend con URL del frontend

Ahora que tienes la URL de Vercel:

1. Ve a Railway (Paso 4)
2. Edita la variable `FRONTEND_URL` con tu URL de Vercel
3. Railway se redesplegará automáticamente

---

## Paso 6: Probar la aplicación

### 6.1 Acceder desde internet

1. Abre tu navegador
2. Ve a la URL de Vercel (Paso 5.3)
3. Deberías ver la pantalla de Login

### 6.2 Credenciales por defecto

```
Email: admin@gestion-aprendices.local
Contraseña: admin123
```

### 6.3 Verificar que todo funciona

1. Haz login
2. Ve a **Aprendices** → deberías ver la tabla
3. Los datos vienen desde la base de datos de Neon ✓

---

## Paso 7: Actualizar la aplicación

Cada vez que hagas cambios:

```powershell
git add .
git commit -m "Descripción de cambios"
git push origin main
```

Railway y Vercel se redesplegaran automáticamente (en 2-3 minutos).

---

## Troubleshooting (Solución de problemas)

### Error: "Cannot connect to database"

**Causa**: URL de Neon incorrecta o no se ejecutó el schema.sql

**Solución**:
1. Verifica que copiaste la URL completa de Neon
2. En Neon, abre SQL Editor y ejecuta: `SELECT table_name FROM information_schema.tables;`
3. Si no ves tablas, repite Paso 3.3

### Error: "CORS error" o "Access Denied"

**Causa**: La variable `FRONTEND_URL` en Railway no coincide con tu URL de Vercel

**Solución**:
1. En Railway, edita `FRONTEND_URL` con tu URL exacta de Vercel
2. Redeploy

### Error: "Invalid JWT Secret"

**Causa**: JWT_SECRET vacío o muy corto

**Solución**:
1. En Railway, edita `JWT_SECRET` con algo largo como: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0`
2. Redeploy

### No veo mis datos en Aprendices

**Causa**: La base de datos está vacía

**Solución**: Los datos de demostración se crean solos. Si no ves nada:
1. En Neon, abre SQL Editor
2. Copia y ejecuta:
   ```sql
   SELECT COUNT(*) as total_aprendices FROM aprendices;
   ```
3. Si dice 0, el seed no se ejecutó. Contacta soporte.

---

## Próximos pasos

Una vez desplegado:

- [ ] Invita a usuarios a registrarse (o crearlos manualmente)
- [ ] Importa datos desde Airtable usando script de migración
- [ ] Personaliza dominios (opcional, ej: `gia.tudominio.com`)
- [ ] Configura respaldo automático de Neon
- [ ] Entrena a coordinadores, líderes de ficha e instructores

---

## URLs de referencia

- Neon Console: https://console.neon.tech/
- Railway Dashboard: https://railway.app/dashboard
- Vercel Dashboard: https://vercel.com/dashboard
- Tu aplicación: https://tu-frontend.vercel.app (reemplaza con tu URL)

---

¿Preguntas? Revisa el archivo `VISUAL_COMO_FUNCIONA.md` para diagramas de la arquitectura.
