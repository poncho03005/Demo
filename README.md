# Groovy Monkey — Garmin-connected fitness RPG

App móvil que conecta con Garmin, convierte tus actividades de correr, nadar
y bici en XP y monedas según distancia y esfuerzo, y te deja gastar esas
monedas en una tienda de cosméticos para tu avatar (un mono).

## Estructura del repo

- `backend/` — API en Node.js/TypeScript (Express + SQLite vía Drizzle). Auth
  propio, motor de XP/monedas, progresión de nivel, tienda/inventario/avatar,
  e integración con Garmin Health API (mock-first).
- `mobile/` — App React Native (bare CLI, con proyectos nativos `android/`/`ios/`
  generados). Pantallas de login, dashboard, actividades, tienda y avatar.

## Backend — cómo correrlo

```bash
cd backend
cp .env.example .env
npm install
npm run seed     # crea las tablas y siembra los items de la tienda
npm run dev      # http://localhost:3000
npm test         # 22 tests unitarios + integración
```

Endpoint clave para probar todo el flujo sin necesitar credenciales de Garmin
todavía: `POST /dev/garmin/simulate-webhook` (requiere JWT), que simula una
notificación de Garmin y corre exactamente el mismo pipeline que usará el
webhook real.

## Mobile — cómo correrlo

```bash
cd mobile
npm install
npm test            # tests de componentes (MonkeyAvatar, XpBar, etc.)
npx react-native run-android   # o run-ios, con un emulador/dispositivo activo
```

Por defecto la app apunta a `http://10.0.2.2:3000` (backend local visto desde
el emulador de Android) — ajusta `API_BASE_URL` en `mobile/src/api/client.ts`
si usas iOS simulator (`http://localhost:3000`) o un backend desplegado.

## Conectar Garmin de verdad

La integración con Garmin está construida detrás de una interfaz
(`GarminClient`) con una implementación mock que ya está enchufada por
defecto, así que todo el sistema (XP, monedas, tienda, avatar) se puede
probar hoy mismo sin esperar a Garmin. Para conectar la cuenta real:

1. Crea una cuenta en [developer.garmin.com](https://developer.garmin.com) y
   solicita acceso al **Health API** (requiere revisión de Garmin).
2. Registra la app en el portal para obtener `GARMIN_CONSUMER_KEY` y
   `GARMIN_CONSUMER_SECRET` (OAuth 1.0a).
3. Expón el backend con una URL pública HTTPS (ngrok en desarrollo, o un
   deploy real) y regístrala como webhook/callback en el portal de Garmin.
4. Define las variables de entorno en `backend/.env` y cambia
   `MockGarminClient` por `RealGarminClient` en
   `backend/src/modules/garmin/garmin.routes.ts` y
   `garmin.webhook.routes.ts`.

Ver `backend/src/modules/garmin/garmin.client.real.ts` para la implementación
OAuth 1.0a ya lista para cuando tengas las credenciales.
