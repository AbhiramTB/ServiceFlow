# ServiceFlow — Frontend

React 19 + TypeScript + Vite application styled with Tailwind CSS v4 and DaisyUI v5.

## Run Locally

```sh
npm ci
npm run dev
```

By default, API requests target `http://localhost:4000/api`. Override with `VITE_API_BASE_URL` in `.env` if needed:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

Scripts:
- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run build` — Type-check (`tsc -b`) and build production bundle (`dist/`)
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

## Routes & Access Control

- **Guest-only routes (`GuestRoute`)**: `/` (Landing), `/login` (Employee Sign in / Sign up), `/admin/login` (Admin Sign in). Signed-in users are automatically redirected to their role's dashboard.
- **Employee routes (`ProtectedRoute` with `allowedRoles={['employee']}`)**:
  - `/dashboard` — Employee Dashboard with personal status statistics
  - `/my-services` — Filterable, searchable, paginated list of assigned service requests with inline status updates
- **Admin routes (`ProtectedRoute` with `allowedRoles={['admin']}`)**:
  - `/admin/dashboard` — Admin Dashboard with global service statistics
  - `/admin/service-requests` — Filterable, searchable, paginated list of all service requests with inline status updates
  - `/admin/service-requests/new` — Create and assign a new service request to an employee

## Directory Structure

| Directory | Purpose |
| --- | --- |
| `src/assets` | Brand assets (`serviceflow-logo.png`) |
| `src/components` | Reusable UI components (`AuthForm`, `FormField`, `Header`, `ThemeSwitcher`, `DashboardShell`, `RedirectToastify`, `RouteGuards`, `ServiceRequestForm`, `ServiceRequestList`, `ServiceRequestBrowser`, `ServiceRequestStatsGrid`, `PageHeader`) |
| `src/layouts` | App shell with `react-hot-toast` `<Toaster />` (`AppLayout.tsx`) |
| `src/pages` | Route page views |
| `src/services` | Axios `apiClient` with JWT attach + automatic `401` token refresh interceptor (`api.ts`), `authService`, and `serviceRequestService` |
| `src/utils` | Form validators, session storage helpers, and DaisyUI theme persistence |

## Reusable Components & Features

- **Authentication UI**: `AuthForm` + `FormField` (with password visibility toggle), client-side validation + `react-hot-toast` errors, and `RedirectToastify` on auth transitions.
- **Axios Interceptor**: Attaches `Authorization: Bearer <accessToken>` on outgoing requests and deduplicates concurrent `401` refresh calls via `/auth/refresh`.
- **Service Request UI**: `ServiceRequestStatsGrid` and `ServiceRequestList` include DaisyUI `skeleton` shimmer loading states and semantic status badges (`Pending` warning/yellow, `In Progress` info/blue, `Completed` success/green).
- **Multi-Theme Support**: `ThemeSwitcher` supports all 35 built-in DaisyUI themes with `localStorage` persistence (`srms-theme`).
