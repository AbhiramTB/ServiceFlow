import { useId, type InputHTMLAttributes } from 'react'

export type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function FormField({
  id,
  label,
  error,
  className = '',
  ...props
}: FormFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <fieldset className="fieldset w-full">
      <label className="fieldset-legend text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={`input w-full ${error ? 'input-error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <p className="text-xs text-error">{error}</p>}
    </fieldset>
  )
}
