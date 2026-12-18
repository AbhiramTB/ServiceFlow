import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export type RedirectToastifyProps = {
  to: string
  message: string
  type?: 'success' | 'error'
  toastId?: string
  replace?: boolean
}

export function RedirectToastify({
  to,
  message,
  type = 'success',
  toastId,
  replace = true,
}: RedirectToastifyProps) {
  const navigate = useNavigate()

  useEffect(() => {
    const id = toastId ?? `redirect-${to}-${message}`
    if (type === 'error') {
      toast.error(message, { id })
    } else {
      toast.success(message, { id })
    }
    navigate(to, { replace })
  }, [message, navigate, replace, to, toastId, type])

  return null
}
