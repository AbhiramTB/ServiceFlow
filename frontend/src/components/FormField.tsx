import { useId, useState, type InputHTMLAttributes } from 'react'

export type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function FormField({
  id,
  label,
  error,
  type = 'text',
  className = '',
  disabled,
  ...props
}: FormFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <fieldset className="fieldset w-full">
      <label className="fieldset-legend text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>

      <div className={`input w-full ${error ? 'input-error' : ''} ${className}`.trim()}>
        <input
          id={inputId}
          type={isPassword && visible ? 'text' : type}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="btn btn-ghost btn-xs text-base-content/60"
            onClick={() => setVisible((prev) => !prev)}
            disabled={disabled}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      {error && <p className="text-xs text-error">{error}</p>}
    </fieldset>
  )
}
