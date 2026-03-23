# 🎓 Guía SIMPLE para Instalar en tu Máquina (Sin Experiencia en Programación)

## 📋 ¿Qué es esto?

Tienes un **sistema web** hecho con:
- **Backend** (servidor que guarda datos) = carpeta `backend`
- **Frontend** (lo que ves en el navegador) = carpeta `frontend`
- **Base de datos** (donde se guardan los datos) = PostgreSQL

Todo está en: `C:\Users\carlo\Documents\GIA+2026\gestion-aprendices\`

---

## 📦 Paso 1: Descargar Herramientas Necesarias

### A) Node.js (el "motor" para ejecutar el código)

1. Abre navegador: https://nodejs.org
2. **Descarga la versión LTS** (la verde grande que dice "LTS")
3. Instala como cualquier programa (siguiente, siguiente, siguiente)
4. Abre **Command Prompt** o **PowerShell** y escribe:
   ```
   node --version
   ```
   Si sale un número (ej: v18.0.0), ¡funcionó!

### B) PostgreSQL (la base de datos)

1. Descarga: https://www.postgresql.org/download/windows/
2. Sigue el instalador, anota la **contraseña** que pongas (importante!)
3. Puerto: `5432` (déjalo así)
4. Datos de acceso:
   - Usuario: `postgres`
   - Contraseña: **la que pusiste**

---

## 🚀 Paso 2: Preparar el Código (SOLO 1 VEZ)

### Abre PowerShell (Windows + X → Windows PowerShell)

```powershell
# Ir a la carpeta del proyecto
cd "C:\Users\carlo\Documents\GIA+2026\gestion-aprendices"

# Crear la base de datos
cd backend

# Instalar dependencias del backend (demora ~2 min)
npm install

# Crear archivo .env
copy .env.example .env
```

**Editar `backend\.env`:**
1. Abre carpeta `backend`
2. Busca archivo `.env`
3. Abre con Bloc de Notas
4. Reemplaza contraseña:
   ```
   DB_PASSWORD=LA_CONTRASENA_DE_POSTGRESQL
   JWT_SECRET=miSecreto123456789012345678901234
   ```
5. Guarda (Ctrl+S)

### Para el Frontend

```powershell
cd ../frontend

# Instalar dependencias (demora ~1 min)
npm install

# Crear archivo .env
copy .env.example .env
```

**El archivo `.env` del frontend ya está bien, no toques**

---

## 🔧 Paso 3: Crear la Base de Datos

### Opción A: PostgreSQL Local (Recomendado)

1. Abre **PostgreSQL Command Line Interface** (lo instalaste arriba)
2. Escribe la contraseña (no verás asteriscos, escribe igual)
3. Ejecuta:
   ```sql
   CREATE DATABASE gestion_aprendices;
   \q
   ```

4. Abre PowerShell en `backend`:
   ```powershell
   # Ejecutar el script de creación de tablas
   psql -U postgres -d gestion_aprendices -f ..\database\schema.sql
   ```

### Opción B: Usar Neon (en la nube, más fácil)

Si PostgreSQL local da problemas:

1. Ve a: https://neon.tech (clic en "Sign up")
2. Crea cuenta gratis
3. Copia el "Connection String"
4. En `backend\.env`:
   ```
   DATABASE_URL=postgresql://user:password@host/dbname
   ```

---

## ▶️ Paso 4: EJECUTAR EL SISTEMA

**¡AHORA SÍ! Abre 2 PowerShell (una para cada cosa)**

### PowerShell 1: Backend (servidor)

```powershell
cd "C:\Users\carlo\Documents\GIA+2026\gestion-aprendices\backend"
npm run dev
```

**Deberías ver:**
```
✓ Conexión a BD establecida correctamente
✓ Servidor iniciado en http://localhost:5000
```

**¡DÉJALO CORRIENDO, no cierres esta ventana!**

---

### PowerShell 2: Frontend (lo que ves)

```powershell
cd "C:\Users\carlo\Documents\GIA+2026\gestion-aprendices\frontend"
npm run dev
```

**Deberías ver:**
```
VITE v5.0.8  ready in 245 ms

➜  Local:   http://localhost:5173/
```

Se abrirá automáticamente en el navegador

---

## 🔓 Paso 5: Login

En el navegador (que se abre automáticamente):

- **Email:** `admin@gestion-aprendices.local`
- **Password:** `admin123`

Haz clic en "Iniciar Sesión"

---

## ✅ ¿Cómo sé que funcionó?

- [ ] PowerShell 1: Servidor corriendo sin errores
- [ ] PowerShell 2: Frontend abierto en navegador
- [ ] Puedes hacer login
- [ ] Ves el Dashboard
- [ ] Puedes entrar a "Aprendices"

---

## 🆘 Soluciones Rápidas

### Error: "Cannot find module"
```
cd backend
npm install
cd ../frontend
npm install
```

### Error: "Connection refused"
- PostgreSQL NO está corriendo
- Abre: pgAdmin (lo instalaste con PostgreSQL)
- Verifica que la BD existe

### Error: "CORS error"
- Ignora, probablemente el backend aún se está iniciando
- Espera 5 segundos y recarga el navegador

### PowerShell dice "npm no reconocido"
- Node.js no se instaló bien
- Reinicia la máquina
- Vuelve a instalar Node.js

---

## 📝 Carpetas Importantes (Para Referencia)

```
C:\Users\carlo\Documents\GIA+2026\gestion-aprendices\
├── backend/           ← Aquí corre el servidor
│   └── .env          ← EDITA AQUÍ (BD y contraseña)
├── frontend/         ← Aquí corre lo que ves
│   └── .env          ← No toques
└── database/
    └── schema.sql    ← La estructura de BD
```

---

## 📱 ¿Qué Puedes Hacer Ahora?

1. ✅ Login
2. ✅ Ver Dashboard
3. ✅ Entrar a "Aprendices"
4. ✅ Buscar aprendices
5. ✅ Filtrar por estado
6. ✅ Paginar
7. ⏳ (Próximo) Crear nuevos aprendices
8. ⏳ (Próximo) Ver detalles

---

## ⚠️ Errores Comunes al Empezar

| Error | Solución |
|-------|----------|
| "psql: comando no reconocido" | PostgreSQL no está en PATH, reinstálalo |
| "Connection refused" | PostgreSQL no corre, abrelo desde Inicio |
| "npm install demora mucho" | Normal, espera (hasta 5 minutos) |
| "Cannot GET /api/..." | Backend no está ejecutándose, verifica PowerShell 1 |
| Todo funciona pero dice "Error al cargar" | Espera 10 segundos y recarga |

---

## 🎯 Pasos Resumidos

```
1. npm install en backend y frontend (1 vez)
2. Crear BD con schema.sql (1 vez)
3. Editar .env del backend con contraseña (1 vez)
4. Ejecutar "npm run dev" en 2 PowerShell (cada vez que uses)
5. Abrir http://localhost:5173 en navegador
```

---

## 💡 Tips

- Los 2 PowerShell deben estar corriendo **siempre juntos**
- Si cierras uno, cierra el otro y vuelve a empezar
- Los datos se guardan en PostgreSQL (aunque cierres las ventanas)
- Si quieres "desinstalar", solo borra la carpeta `gestion-aprendices`

---

**¿Preguntas? Avísame en qué paso te trancas** 😊
