import { toast } from 'sonner'

/** Toast timing from Figma 23:72: auto-dismiss after 4 s; errors stay until resolved. */
const AUTO_DISMISS_MS = 4000

type ToastAction = { label: string; onClick: () => void }

export const notify = {
  success(message: string) {
    return toast.success(message, { duration: AUTO_DISMISS_MS })
  },
  info(message: string) {
    return toast.info(message, { duration: AUTO_DISMISS_MS })
  },
  /** Errors stay on screen and offer an action (for example "Tentar"). */
  error(message: string, action: ToastAction) {
    return toast.error(message, { duration: Number.POSITIVE_INFINITY, action })
  },
  dismiss(id?: string | number) {
    toast.dismiss(id)
  },
}
