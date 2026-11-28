# Frontend Banco Cloud

Aplicación Angular (standalone components) para la gestión de cheques. Consume el backend
(`banco-cloud-backend`) con el JWT que entrega Amazon Cognito (IDaaS).

## Funcionalidades

| Ruta | Rol | Descripción |
|---|---|---|
| `/dashboard` | cualquiera autenticado | Menú según el rol |
| `/emitir-cheque` | USER | Emitir un cheque |
| `/consultar-cheques` | USER | Ver mis cheques |
| `/admin-cheques` | ADMIN | Listar todos los cheques, cambiar estado y registrar devoluciones |
| `/autorizar-clientes` | ADMIN | Autorizar clientes |

## Autenticación (Cognito + PKCE)

1. Si no hay sesión, `authGuard` redirige a la página de login de Cognito (`AuthService.login()`).
2. Cognito vuelve a la app con `?code=...`; al iniciar, `AuthService.handleRedirect()` canjea el código por el token.
3. El token se guarda en `sessionStorage` y `authInterceptor` lo agrega como `Authorization: Bearer <JWT>`
   a cada llamada al backend.
4. Los roles salen del claim `cognito:groups` (`USER` / `ADMIN`) y los controlan `userGuard` / `adminGuard`.

La configuración (dominio, client id, URL de la API) está en `src/app/auth/auth.config.ts`.
No contiene secretos: PKCE no usa client secret.

## Cómo ejecutar

Requisitos: Node.js 20 o superior y npm.

```bash
npm install
npm start          # http://localhost:4200, redirige /api al backend en http://localhost:8081
```

Antes hay que levantar el backend (`ms-cheques`) y tener configurado el IDaaS.

## Compilar y probar

```bash
npm run build                  # genera dist/frontend-banco-cloud
npm test -- --watch=false      # pruebas unitarias (Vitest)
```

## Despliegue

El `Dockerfile` compila la app y la sirve con Caddy (`Caddyfile`). En la nube las llamadas van a API Gateway.

## Estructura

```
src/app/
├─ auth/         # config de Cognito, servicio de login, guards e interceptor del JWT
├─ components/   # login, dashboard, emitir-cheque, consultar-cheques, admin-cheques, autorizar-clientes
└─ services/     # ChequeService (llamadas HTTP al backend)
```