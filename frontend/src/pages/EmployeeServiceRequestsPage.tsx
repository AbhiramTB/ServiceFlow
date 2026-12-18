import { DashboardShell, ServiceRequestBrowser } from '../components'

export function EmployeeServiceRequestsPage() {
  return (
    <DashboardShell
      title="My Services"
      description="View, search, and filter service requests assigned to you."
      logoutRedirectTo="/login"
    >
      <ServiceRequestBrowser perspective="employee" />
    </DashboardShell>
  )
}
