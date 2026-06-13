# PixleMaster

SaaS **multi-tenant** para la gestión integral de agencias de marketing digital
(clientes, prospectos, contenido, tareas, métricas, finanzas, reportes e IA).

Stack: **React 19 + Vite**, **Firebase** (Auth, Firestore, Storage, Functions),
**CSS puro**. Gráficas con Recharts y calendario con FullCalendar (fases posteriores).
IA mediante **Claude (Anthropic)** vía Cloud Functions.

## Arquitectura multi-tenant

Cada agencia es un tenant aislado bajo `agencies/{agencyId}/...`. El `agencyId`,
el `role` y (para clientes) el `clientId` viajan como **custom claims** del token
de Auth y son la base del control de acceso en la UI y de las reglas de seguridad.
Los claims solo se asignan desde la Cloud Function `setUserRole` (Admin SDK).

## Puesta en marcha

```bash
npm install
cp .env.example .env   # rellena tus credenciales de Firebase
npm run dev
```

### Variables de entorno
Ver [.env.example](.env.example) — credenciales del web app de Firebase
(`VITE_FIREBASE_*`). El archivo `.env` está en `.gitignore`.

### Asignar el primer usuario
Tras crear un usuario en Firebase Auth, llama a la Function `setUserRole`
(desde otro admin, o temporalmente con el Admin SDK) para asignarle
`{ agencyId, role }`. Sin claims, el usuario inicia sesión pero no ve módulos.

### Gestión de usuarios (requiere Functions desplegadas)
- **Equipo**: en `/settings` → Equipo, el **super_admin** crea usuarios del staff con su rol.
  Usa la Function `createTeamUser` (crea la cuenta Auth, setea claims y el doc en `users`).
- **Clientes**: al crear un cliente, marca "Crear acceso al portal" y define una contraseña;
  la Function `createClientUser` crea su cuenta con rol `client` y claim `clientId`, de modo
  que al entrar solo ve su portal.
Crear cuentas Auth exige el Admin SDK, por eso van por Cloud Functions (no por el cliente).

## Roles
`super_admin`, `admin`, `designer`, `community_manager`, `video_editor`,
`photographer`, `sales`, `client`. Matriz de permisos en
[src/rbac/permissions.js](src/rbac/permissions.js).

## Estructura
```
src/firebase/   inicialización y helpers (config, auth, db, storage, functions)
src/context/    AuthContext, ThemeContext, TenantContext
src/rbac/       permissions, can, ProtectedRoute, RoleGate
src/layout/     AppShell, Sidebar, Topbar, nav
src/pages/      Login + páginas de módulo (+ client-portal/)
src/components/  ui/ primitivas reutilizables
functions/      Cloud Functions (setUserRole, aiGenerate)
firestore.rules · storage.rules · firestore.indexes.json · firebase.json
```

## Asistente IA (Claude) — despliegue

La página **Asistente IA** (`/ai`) llama a la Cloud Function `aiGenerate`, que
ejecuta Claude en el servidor para no exponer la API key. Para activarla:

```bash
# 1. Instalar dependencias de las functions
cd functions && npm install && cd ..

# 2. Guardar la API key de Anthropic como secreto (no se versiona)
firebase functions:secrets:set ANTHROPIC_API_KEY

# 3. Desplegar las functions
firebase deploy --only functions
```

Modelos disponibles en la UI: `claude-sonnet-4-6` (rápido) y `claude-opus-4-8`
(máxima calidad). Sin desplegar, la UI funciona pero mostrará un aviso al generar.

> Recuerda también desplegar reglas/índices cuando cambien:
> `firebase deploy --only firestore:rules,firestore:indexes,storage`

## Roadmap
Completado: **Hito 1** (Auth/Roles/Layout), **Fase 2** (Clientes), **Fase 3** (CRM),
**Fase 4** (Calendario + Aprobaciones), **Fase 5** (Tareas + Biblioteca),
**Fase 6** (Métricas + Salud + Finanzas), **Fase 7** (Reportes + Notificaciones),
**Fase 8** (Asistente IA). Pendiente: **Fase 9** — portal del cliente ampliado,
integraciones (Meta/TikTok/Google) y estrategia de venta multi-agencia.
