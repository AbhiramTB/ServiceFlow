# ServiceFlow — Mini Service Request Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js + TypeScript) application for creating, assigning, filtering, and tracking service requests with role-based access control (`admin` and `employee`).

---

## 1. Setup Instructions

### Prerequisites
- **Node.js** `>= 24`
- **npm**
- **MongoDB** running locally (default: `mongodb://127.0.0.1:27017/service_request_management`) or a MongoDB Atlas URI

### Backend Setup

```sh
cd backend
npm ci
cp .env.example .env
```

Edit `backend/.env` if needed (especially `MONGODB_URI`, `JWT_SECRET`, and `JWT_REFRESH_SECRET` — each JWT secret must be at least 32 characters).

Seed the default administrator account:

```sh
npm run seed:admin
```

> Default seeded admin credentials (override via `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `.env` or shell):
> - **Email:** `admin@srms.local`
> - **Password:** `Admin@12345`

Start the backend API (`http://localhost:4000`):

```sh
npm run dev
```

Run automated backend tests:

```sh
npm test
```

Verify health endpoint: `GET http://localhost:4000/api/health` -> `{"status":"ok"}`.

### Frontend Setup

```sh
cd frontend
npm ci
```

Optional: create `frontend/.env` to override the API URL (defaults to `http://localhost:4000/api`):

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

Start the Vite dev server (`http://localhost:5173`):

```sh
npm run dev
```

---

## 2. Database Schema Explanation

### `User` Collection (`backend/src/infrastructure/models/user.model.ts`)

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | `String` | Required, trimmed, 2–60 chars |
| `email` | `String` | Required, unique, lowercase, trimmed |
| `passwordHash` | `String` | Required, `bcryptjs` hash (cost 12), `select: false` |
| `role` | `String` | Required, enum: `"admin"` \| `"employee"` |
| `isActive` | `Boolean` | Default `true` |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose `{ timestamps: true }` |

**Indexes on `User`:**
- `{ email: 1 }` (unique) — accelerates login/signup lookups (`findByEmail`).
- `{ role: 1, isActive: 1, name: 1 }` — accelerates admin's active employee dropdown (`findEmployees`) sorted alphabetically without in-memory sorting.

### `ServiceRequest` Collection (`backend/src/infrastructure/models/service-request.model.ts`)

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `title` | `String` | Required, trimmed, 3–120 chars |
| `description` | `String` | Required, trimmed, 5–2000 chars |
| `status` | `String` | Required, enum: `"PENDING"` \| `"IN_PROGRESS"` \| `"COMPLETED"`, default `"PENDING"` |
| `assignedTo` | `ObjectId` | Required, ref `"User"` (Employee ID) |
| `createdBy` | `ObjectId` | Required, ref `"User"` (Admin ID) |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose `{ timestamps: true }` |

**Indexes on `ServiceRequest` (ESR — Equality -> Sort -> Range):**
- `{ createdAt: -1 }` — Admin unfiltered list sorted newest-first.
- `{ status: 1, createdAt: -1 }` — Admin status-filtered list + global `getStats()` aggregation.
- `{ assignedTo: 1, createdAt: -1 }` — Employee unfiltered list (`assignedTo = req.user.id`).
- `{ assignedTo: 1, status: 1, createdAt: -1 }` — Employee status-filtered list + employee-scoped `getStats(assignedTo)` aggregation.

---

## 3. API Endpoint Summary

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Auth / Role | Request Body / Query | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Public | — | Server health check (`200`) |
| `POST` | `/auth/signup` | Public | `{ name, email, password }` | Register employee account + issue token pair (`201`) |
| `POST` | `/auth/login` | Public | `{ email, password }` | User login + issue `accessToken`, `refreshToken`, `user` (`200`) |
| `POST` | `/auth/admin/login` | Public | `{ email, password }` | Admin login; rejects non-admins (`403`) (`200`) |
| `POST` | `/auth/refresh` | Public | `{ refreshToken }` | Verify refresh token & issue new token pair (`200`) |
| `GET` | `/auth/me` | Bearer JWT | — | Return current authenticated user (`200`) |
| `GET` | `/service-requests` | `admin` or `employee` | Query: `status`, `search`, `page`, `limit` | Paginated, filtered list (server-scoped to `assignedTo = user.id` for employees) (`200`) |
| `GET` | `/service-requests/stats` | `admin` or `employee` | — | Counts for `total`, `pending`, `inProgress`, `completed` (employee-scoped for employees) (`200`) |
| `GET` | `/service-requests/employees` | `admin` only | — | List active employees for request assignment (`200`) |
| `POST` | `/service-requests` | `admin` only | `{ title, description, assignedTo, status? }` | Create & assign a service request (`201`) |
| `PATCH` | `/service-requests/:id/status` | `admin` or `employee` | Body: `{ status }` | Update status; employees restricted to their own assigned requests (`403` otherwise) (`200`) |

---

## 4. Architecture Overview

### Backend (`backend/src`) — Clean Architecture + SOLID + DI (`tsyringe`)
- **`application/`**: Entities, repository interfaces (`IUserRepository`, `IServiceRequestRepository`), and single-responsibility use cases (`auth/login`, `auth/admin-login`, `auth/signin`, `auth/refresh`, `service-requests/create-service-request`, `service-requests/list-service-requests`, `service-requests/get-service-request-stats`, `service-requests/update-service-request-status`, `service-requests/list-employees`) with explicit `InputDTO` / `OutputDTO` contracts.
- **`infrastructure/`**: Mongoose schemas (`UserModel`, `ServiceRequestModel`) and repository implementations.
- **`services/`**: Password hashing (`PasswordService` via `bcryptjs`) and JWT access/refresh signing & verification (`TokenService` via `jsonwebtoken` with `type: "access" | "refresh"` isolation).
- **`presentation/`**: Express routes, Zod validation middlewares (`validateBody`, `validateQuery`, `validateParams`), JWT + RBAC middlewares (`authenticate`, `authorizeRoles`), thin controllers, and global `errorMiddleware`.
- **`constants/`**: Centralized `HttpStatus` enum (`http-status.ts`) and `MESSAGES` object (`messages.ts`).
- **`container/`**: `tsyringe` composition root binding interfaces to concrete implementations.

### Frontend (`frontend/src`) — React + TypeScript + Tailwind CSS v4 + DaisyUI v5
- **`services/`**: Axios instance (`apiClient`) with request interceptor attaching `Bearer <accessToken>` and response interceptor deduplicating concurrent `401` refreshes via `/auth/refresh`; typed `authService` and `serviceRequestService`.
- **`utils/`**: Session persistence (`authSession.ts`), form validation (`auth.ts`, `serviceRequest.ts`), and theme persistence (`theme.ts`).
- **`components/`**: Modular UI components (listed below) styled with DaisyUI semantic tokens, supporting all 35 built-in DaisyUI themes and `react-hot-toast` feedback.
- **`pages/` & `App.tsx`**: Guest-guarded routes (`/`, `/login`, `/admin/login`), employee-protected routes (`/dashboard`, `/my-services`), and admin-protected routes (`/admin/dashboard`, `/admin/service-requests`, `/admin/service-requests/new`).

---

## 5. Reusable Frontend Components

| Component | Path | Responsibility |
| --- | --- | --- |
| `AuthForm` | [AuthForm.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/AuthForm.tsx) | Reusable login/sign-up card supporting mode switching (`allowModeSwitch`), custom titles, validation toasts, and loading states (used by both User Login/Signup and Admin Login). |
| `FormField` | [FormField.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/FormField.tsx) | DaisyUI `fieldset` + `input` wrapper with inline validation error display and automatic Show/Hide toggle for `type="password"`. |
| `Header` | [Header.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/Header.tsx) | Top bar displaying the cropped **ServiceFlow** logo, navigation slot (`nav`), `ThemeSwitcher`, and right-side `actions`. |
| `ThemeSwitcher` | [ThemeSwitcher.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/ThemeSwitcher.tsx) | DaisyUI dropdown + `theme-controller` radio selector with live per-theme color swatches and `localStorage` persistence. |
| `DashboardShell` | [DashboardShell.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/DashboardShell.tsx) | Shared authenticated layout with role-based nav links, user role badge, sign-out flow, and `PageHeader`. |
| `PageHeader` | [PageHeader.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/PageHeader.tsx) | Standardized page title and description block. |
| `RedirectToastify` | [RedirectToastify.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/RedirectToastify.tsx) | Declarative redirect component that triggers a `react-hot-toast` notification and navigates. |
| `GuestRoute` / `ProtectedRoute` | [RouteGuards.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/RouteGuards.tsx) | Route guards preventing logged-in users from returning to guest routes (`/`, `/login`, `/admin/login`) and enforcing role access + `/auth/me` verification on protected routes. |
| `ServiceRequestForm` | [ServiceRequestForm.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/ServiceRequestForm.tsx) | Reusable creation form for title, description, assigned employee dropdown, and initial status. |
| `ServiceRequestStatsGrid` | [ServiceRequestStatsGrid.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/ServiceRequestStatsGrid.tsx) | 4-card status summary (`Total`, `Pending` yellow, `In Progress` blue, `Completed` green) with DaisyUI `skeleton` shimmer loading state. |
| `ServiceRequestList` | [ServiceRequestList.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/ServiceRequestList.tsx) | Paginated grid of service request cards with color-coded status badges, `skeleton` shimmer state, `admin`/`employee` perspective labels, and inline status update selector. |
| `ServiceRequestBrowser` | [ServiceRequestBrowser.tsx](file:///Users/abhiram/Desktop/mini-service-request-system/frontend/src/components/ServiceRequestBrowser.tsx) | Combines debounced search, status filter dropdown, pagination, and status update handler around `ServiceRequestList`. |

---

## 6. Known Limitations & Assumptions

- **Admin provisioning:** Admin accounts are created via `npm run seed:admin` rather than public registration; public `/api/auth/signup` always assigns the `"employee"` role.
- **Employee assignment scope:** Assigning a request checks that the selected user exists, is active, and has role `"employee"`; it does not check employee workload/availability.
- **Stateless JWT refresh tokens:** Refresh tokens are verified via signature/expiry and `isActive` check, without a server-side token revocation table (`logout` clears tokens client-side).
- **Client token storage:** Access and refresh tokens are stored in `localStorage` (`srms-auth`) for simplicity in this SPA; production deployments should prefer `HttpOnly` cookies for refresh tokens.
- **Hardening & test scope:** `helmet` and `express-rate-limit` are not installed yet. Backend tests in `backend/tests/` use in-memory repository fakes (no live MongoDB required to run `npm test`); live DB behavior and end-to-end API routes were verified via `curl` and `syncIndexes()`.

---

## 7. AI Usage & Validation

- **How AI was used:** Used Antigravity to scaffold and iteratively refine Clean Architecture backend modules, Zod validators, TypeScript DTOs, Axios refresh interceptors, reusable DaisyUI components, logo cropping, and documentation.
- **How outputs were validated:**
  - Verified TypeScript compilation (`npm --prefix backend run build`, `npm --prefix frontend run build`) and linting (`npm --prefix frontend run lint`).
  - Audited and fixed Zod v4 optional query validation (`status` default/optional handling) and `ProtectedRoute` / `RouteGuards` behavior.
  - Verified MongoDB index creation via `syncIndexes()` and `collection.indexes()`.
  - Executed live HTTP checks against `localhost:4000` covering admin login, token refresh & token-type isolation (`401`), employee scoping/IDOR protection (`403` on unassigned `PATCH /:id/status` and admin-only routes), and validation errors (`400`).
