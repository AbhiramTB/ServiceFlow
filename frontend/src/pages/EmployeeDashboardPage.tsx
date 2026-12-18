import { DashboardShell } from '../components'
import { getAuthSession } from '../utils'

export function EmployeeDashboardPage() {
  const session = getAuthSession()

  return (
    <DashboardShell
      title="Employee Dashboard"
      description={`Welcome back, ${session?.user.name ?? 'Employee'}. View and update your assigned service requests here.`}
      logoutRedirectTo="/login"
    >
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <h2 className="card-title text-base-content">My Assigned Requests</h2>
          <p className="text-sm text-base-content/65">
            Signed in as {session?.user.email} ({session?.user.role}).
          </p>
        </div>
      </div>
    </DashboardShell>
  )
}
