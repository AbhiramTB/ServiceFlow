# ServiceFlow — Backend API

Express.js + TypeScript + MongoDB REST API structured with Clean Architecture, SOLID principles, and `tsyringe` dependency injection.

## Architecture

| Directory under `src` | Responsibility |
| --- | --- |
| `presentation/routes` | Map HTTP methods and paths to middleware + controller handlers. |
| `presentation/middlewares` | Verify JWTs (`authenticate`), check roles (`authorizeRoles`), validate body/query/params (`validate*`), and handle errors (`errorMiddleware`). |
| `presentation/validators` | Zod schemas for auth and service-request payloads/queries. |
| `presentation/controllers` | Read validated input and return `HttpStatus` + `MESSAGES` JSON responses. |
| `application/entities` | Domain entity types (`UserEntity`, `ServiceRequestEntity`, `ServiceRequestStats`). |
| `application/repositories` | Repository contracts (`IUserRepository`, `IServiceRequestRepository`). |
| `application/use-cases/auth` | `login`, `admin-login`, `signin` (signup), and `refresh` use cases with `InputDTO` / `OutputDTO` interfaces. |
| `application/use-cases/service-requests` | `create-service-request`, `list-service-requests`, `get-service-request-stats`, `update-service-request-status`, and `list-employees` use cases with DTOs. |
| `infrastructure/models` | Mongoose schemas and ESR indexes (`UserModel`, `ServiceRequestModel`). |
| `infrastructure/repositories` | Mongoose implementations of `IUserRepository` and `IServiceRequestRepository`. |
| `services/password` | `IPasswordService` + `PasswordService` (`bcryptjs`, cost 12). |
| `services/token` | `ITokenService` + `TokenService` (JWT access + refresh token pairs with `type` isolation). |
| `constants` | `HttpStatus` enum and centralized `MESSAGES` constants. |
| `container` | `tsyringe` DI composition root. |
| `config` | Zod-validated environment variables and MongoDB connection helpers. |
| `scripts` | `seed-admin.ts` CLI script for creating the initial admin user. |

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | HTTP server port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `MONGODB_URI` | — | MongoDB connection string (required) |
| `JWT_SECRET` | — | Access token secret, min 32 chars (required) |
| `JWT_EXPIRES_IN` | `15m` | Access token TTL |
| `JWT_REFRESH_SECRET` | `JWT_SECRET` | Refresh token secret, min 32 chars (optional, recommended in production) |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Refresh token TTL |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `System Admin` / `admin@srms.local` / `Admin@12345` | Optional overrides for `npm run seed:admin` |

## Run Locally

Use Node.js 24 or later:

```sh
npm ci
cp .env.example .env
npm run seed:admin
npm run dev
```

Other scripts:
- `npm test` — Run backend unit & RBAC tests (`tests/*.test.ts` via `node:test`)
- `npm run build` — Compile TypeScript into `dist/`
- `npm start` — Run compiled server (`dist/server.js`)
- `npm run seed:admin` — Seed an admin account in MongoDB

## Database Schemas & Indexes

- **`User`**: `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`"admin" | "employee"`), `isActive`, `createdAt`, `updatedAt`.
  - Indexes: `{ email: 1 }` (unique), `{ role: 1, isActive: 1, name: 1 }`.
- **`ServiceRequest`**: `title`, `description`, `status` (`"PENDING" | "IN_PROGRESS" | "COMPLETED"`), `assignedTo` (ref `User`), `createdBy` (ref `User`), `createdAt`, `updatedAt`.
  - Indexes: `{ createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `{ assignedTo: 1, createdAt: -1 }`, `{ assignedTo: 1, status: 1, createdAt: -1 }`.

## API Endpoints

- `GET /api/health` — Public health check
- `POST /api/auth/signup` — Register employee & return `{ accessToken, refreshToken, user }`
- `POST /api/auth/login` — User login & return `{ accessToken, refreshToken, user }`
- `POST /api/auth/admin/login` — Admin-only login (`403` if not `admin`)
- `POST /api/auth/refresh` — Refresh `{ accessToken, refreshToken }`
- `GET /api/auth/me` — Authenticated user profile
- `GET /api/service-requests` — Paginated & filtered list (`admin`: all; `employee`: scoped to `assignedTo = user.id`)
- `GET /api/service-requests/stats` — Status counts (`admin`: all; `employee`: scoped to `assignedTo = user.id`)
- `GET /api/service-requests/employees` — Active employees list (`admin` only)
- `POST /api/service-requests` — Create & assign service request (`admin` only)
- `PATCH /api/service-requests/:id/status` — Update request status (`admin`: any; `employee`: assigned to self only)
