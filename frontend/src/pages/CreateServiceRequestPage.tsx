import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import {
  DashboardShell,
  RedirectToastify,
  ServiceRequestForm,
} from '../components'
import { getApiErrorMessage, serviceRequestService } from '../services'
import type { AuthUser, ServiceRequestFields } from '../utils'

export function CreateServiceRequestPage() {
  const [employees, setEmployees] = useState<AuthUser[]>([])
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [created, setCreated] = useState(false)

  useEffect(() => {
    let active = true
    serviceRequestService
      .listEmployees()
      .then((list) => {
        if (active) setEmployees(list)
      })
      .catch((err) => {
        if (active) toast.error(getApiErrorMessage(err, 'Failed to load employees'))
      })
      .finally(() => {
        if (active) setLoadingEmployees(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (values: ServiceRequestFields) => {
    try {
      await serviceRequestService.create(values)
      setCreated(true)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to create service request'))
    }
  }

  if (created) {
    return (
      <RedirectToastify
        to="/admin/service-requests"
        message="Service request created"
      />
    )
  }

  return (
    <DashboardShell
      title="Create Service Request"
      description="Create a new service request and assign it to an employee."
      logoutRedirectTo="/admin/login"
    >
      <div className="flex justify-center">
        <ServiceRequestForm
          employees={employees}
          employeesLoading={loadingEmployees}
          onSubmit={handleSubmit}
          footer={
            <Link className="btn btn-ghost btn-sm" to="/admin/dashboard">
              Back to dashboard
            </Link>
          }
        />
      </div>
    </DashboardShell>
  )
}
