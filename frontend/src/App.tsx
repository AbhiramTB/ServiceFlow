import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from './components'
import { AppLayout } from './layouts/AppLayout'
import {
  AdminDashboardPage,
  AdminLoginPage,
  CreateServiceRequestPage,
  EmployeeDashboardPage,
  EmployeeServiceRequestsPage,
  HomePage,
  LoginPage,
  ServiceRequestsPage,
} from './pages'

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
          <Route path="/dashboard" element={<EmployeeDashboardPage />} />
          <Route
            path="/my-services"
            element={<EmployeeServiceRequestsPage />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route
            path="/admin/service-requests"
            element={<ServiceRequestsPage />}
          />
          <Route
            path="/admin/service-requests/new"
            element={<CreateServiceRequestPage />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  )
}

export default App
