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

Hay **dos formas** de conectar una cuenta real de Garmin, con tradeoffs distintos:

### Opción A (ya activa por defecto): login no oficial con email/contraseña

La app usa hoy `POST /garmin/connect/unofficial` (ver
`backend/src/modules/garmin/garmin.unofficial.client.ts`), que inicia sesión
directamente con tu email y contraseña normales de Garmin Connect (vía la
librería `garmin-connect`) — **sin necesitar aprobación de Garmin ni cuenta
de developer**. La pantalla "Conectar Garmin" de la app ya pide estas
credenciales.

- La contraseña se usa solo una vez, en memoria, para obtener los tokens de
  sesión de Garmin (OAuth1 + OAuth2); **nunca se guarda**. Los tokens sí se
  guardan (columna `access_token` de `garmin_connections`) para que la sesión
  "se quede conectada" sin pedir la contraseña de nuevo — el token OAuth2 se
  refresca automáticamente a partir del OAuth1, que dura mucho más.
- Como no hay webhook en este modo, las actividades no llegan solas: la app
  llama a `POST /garmin/sync` (botón "🔄 Sincronizar Garmin" en el Dashboard)
  para traer las actividades recientes y otorgar XP/monedas.
- Limitaciones a tener en cuenta: no es un método soportado oficialmente por
  Garmin (puede romperse si cambian su web), y no funciona si tu cuenta tiene
  verificación en dos pasos (2FA) activada — tendrías que desactivarla
  temporalmente para conectar.

### Opción B: API oficial (Garmin Health API)

La integración oficial también está construida detrás de una interfaz
(`GarminClient`) con una implementación mock ya enchufada, así que en
cualquier momento se puede migrar a un webhook real y soportado oficialmente:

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
