# Guía de Despliegue MVP - Hedgie

## Resumen de Arquitectura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│    Backend      │────▶│   Supabase      │
│   (Vercel)      │     │   (Railway)     │     │   (Database)    │
│   Expo Web      │     │   Express API   │     │   PostgreSQL    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Paso 1: Configurar Supabase (Base de Datos)

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto (elige la región más cercana)
3. Ve a **SQL Editor** y ejecuta el contenido de:
   - `packages/api/src/db/migrations/001_initial_schema.sql`
   - `packages/api/src/db/migrations/001_user_trading.sql`
4. Ve a **Settings > API** y copia:
   - Project URL → `SUPABASE_URL`
   - anon public key → `SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_KEY`

## Paso 2: Desplegar Backend (Railway - Recomendado)

Railway es más simple para Express.js y tiene tier gratuito.

### Opción A: Railway (Recomendado)

1. Ve a [railway.app](https://railway.app) y conecta tu cuenta de GitHub
2. Crea nuevo proyecto → Deploy from GitHub repo
3. Selecciona este repositorio
4. En Settings, configura:
   - **Root Directory**: `packages/api`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start`
5. En Variables, agrega:
   ```
   SUPABASE_URL=<tu-url>
   SUPABASE_ANON_KEY=<tu-key>
   SUPABASE_SERVICE_KEY=<tu-service-key>
   ALPACA_API_KEY=<tu-alpaca-key>
   ALPACA_SECRET_KEY=<tu-alpaca-secret>
   CORS_ORIGIN=https://tu-frontend.vercel.app
   NODE_ENV=production
   ```
6. Genera un dominio público en Settings → Networking → Generate Domain
7. Copia la URL del backend (ej: `https://hedgie-api.up.railway.app`)

### Opción B: Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Importa el repositorio desde GitHub
3. Configura:
   - **Root Directory**: `packages/api`
   - **Framework Preset**: Other
4. Agrega las variables de entorno (mismas que Railway)
5. Deploy

## Paso 3: Desplegar Frontend (Vercel)

1. Ve a [vercel.com](https://vercel.com)
2. Importa el repositorio desde GitHub
3. Configura:
   - **Root Directory**: `apps/mobile`
   - **Framework Preset**: Other
   - **Build Command**: `npm run vercel-build`
   - **Output Directory**: `dist`
4. Agrega variables de entorno:
   ```
   EXPO_PUBLIC_API_URL=https://tu-backend.railway.app
   EXPO_PUBLIC_SUPABASE_URL=<tu-supabase-url>
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<tu-supabase-anon-key>
   ```
5. Deploy

## Paso 4: Cargar Datos Iniciales

Una vez desplegado el backend, ejecuta el scraper para poblar la base de datos:

```bash
# En tu máquina local con las variables de producción
SUPABASE_URL=<prod-url> SUPABASE_ANON_KEY=<key> SUPABASE_SERVICE_KEY=<key> npm run scrape
```

O crea un endpoint protegido para ejecutarlo remotamente.

## Paso 5: Pruebas Móviles (Expo Go)

Para probar en dispositivos móviles reales:

1. Instala **Expo Go** en tu teléfono (iOS/Android)
2. Ejecuta localmente:
   ```bash
   cd apps/mobile
   EXPO_PUBLIC_API_URL=https://tu-backend.railway.app npm start
   ```
3. Escanea el código QR con Expo Go

## URLs de Producción

Una vez desplegado, tendrás:

| Servicio | URL |
|----------|-----|
| Frontend Web | `https://hedgie.vercel.app` |
| Backend API | `https://hedgie-api.up.railway.app` |
| Supabase | Dashboard en supabase.com |

## Variables de Entorno Requeridas

### Backend (Railway/Vercel)
```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_KEY=eyJxxx

# Alpaca Trading (Paper)
ALPACA_API_KEY=PKxxx
ALPACA_SECRET_KEY=xxx

# Server
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://tu-frontend.vercel.app
```

### Frontend (Vercel)
```env
EXPO_PUBLIC_API_URL=https://tu-backend.railway.app
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
```

## Troubleshooting

### Error de CORS
Verifica que `CORS_ORIGIN` en el backend incluya la URL exacta del frontend.

### Error de conexión a Supabase
Verifica que las credenciales sean correctas y el proyecto exista.

### La app no carga datos
1. Verifica que el backend esté corriendo (`/health` endpoint)
2. Ejecuta el scraper para poblar datos
3. Revisa los logs en Railway/Vercel
