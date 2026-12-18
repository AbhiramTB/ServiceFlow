import { useState, type FormEvent, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import {
  INITIAL_SERVICE_REQUEST_FIELDS,
  SERVICE_REQUEST_STATUSES,
  validateServiceRequest,
  type AuthUser,
  type ServiceRequestFieldErrors,
  type ServiceRequestFields,
  type ServiceRequestStatus,
} from '../utils'
import { FormField } from './FormField'

export type ServiceRequestFormProps = {
  employees: AuthUser[]
  employeesLoading?: boolean
  onSubmit: (values: ServiceRequestFields) => void | Promise<void>
  footer?: ReactNode
}

export function ServiceRequestForm({
  employees,
  employeesLoading = false,
  onSubmit,
  footer,
}: ServiceRequestFormProps) {
  const [fields, setFields] = useState<ServiceRequestFields>(
    INITIAL_SERVICE_REQUEST_FIELDS,
  )
  const [errors, setErrors] = useState<ServiceRequestFieldErrors>({})
  const [pending, setPending] = useState(false)

  const setField = <K extends keyof ServiceRequestFields>(
    key: K,
    value: ServiceRequestFields[K],
  ) => {
    setFields((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const nextErrors = validateServiceRequest(fields)
    const firstError = Object.values(nextErrors).find(Boolean)
    if (firstError) {
      setErrors(nextErrors)
      toast.error(firstError)
      return
    }

    setPending(true)
    try {
      await onSubmit({
        ...fields,
        title: fields.title.trim(),
        description: fields.description.trim(),
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="card w-full max-w-xl border border-base-300 bg-base-100 shadow-sm">
      <form noValidate onSubmit={handleSubmit} className="card-body gap-3 p-6 sm:p-8">
        <FormField
          label="Title"
          name="title"
          placeholder="Laptop VPN configuration"
          value={fields.title}
          onChange={(e) => setField('title', e.target.value)}
          error={errors.title}
          disabled={pending}
        />

        <fieldset className="fieldset w-full">
          <label className="fieldset-legend text-sm font-medium" htmlFor="sr-description">
            Description
          </label>
          <textarea
            id="sr-description"
            name="description"
            rows={4}
            placeholder="Describe the service request details..."
            className={`textarea w-full ${errors.description ? 'textarea-error' : ''}`.trim()}
            value={fields.description}
            onChange={(e) => setField('description', e.target.value)}
            disabled={pending}
          />
          {errors.description && (
            <p className="text-xs text-error">{errors.description}</p>
          )}
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <fieldset className="fieldset w-full">
            <label className="fieldset-legend text-sm font-medium" htmlFor="sr-employee">
              Assign to employee
            </label>
            <select
              id="sr-employee"
              name="assignedTo"
              className={`select w-full ${errors.assignedTo ? 'select-error' : ''}`.trim()}
              value={fields.assignedTo}
              onChange={(e) => setField('assignedTo', e.target.value)}
              disabled={pending || employeesLoading || employees.length === 0}
            >
              <option value="">
                {employeesLoading
                  ? 'Loading employees...'
                  : employees.length === 0
                    ? 'No employees available'
                    : 'Select employee'}
              </option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} ({employee.email})
                </option>
              ))}
            </select>
            {errors.assignedTo && (
              <p className="text-xs text-error">{errors.assignedTo}</p>
            )}
          </fieldset>

          <fieldset className="fieldset w-full">
            <label className="fieldset-legend text-sm font-medium" htmlFor="sr-status">
              Status
            </label>
            <select
              id="sr-status"
              name="status"
              className="select w-full"
              value={fields.status}
              onChange={(e) =>
                setField('status', e.target.value as ServiceRequestStatus)
              }
              disabled={pending}
            >
              {SERVICE_REQUEST_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </fieldset>
        </div>

        <button
          type="submit"
          className="btn btn-primary mt-2 w-full"
          disabled={pending || employeesLoading}
        >
          {pending && <span className="loading loading-spinner loading-sm" />}
          Create Service Request
        </button>

        {footer && (
          <div className="border-t border-base-300/60 pt-3 text-center">
            {footer}
          </div>
        )}
      </form>
    </section>
  )
}
