interface ErrorBannerProps {
  message: string
  onDismiss: () => void
  onRetry: () => void
}

export function ErrorBanner({ message, onDismiss, onRetry }: ErrorBannerProps) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 flex items-center justify-between gap-4">
      <span className="text-sm">{message}</span>
      <div className="flex gap-2 shrink-0">
        <button
          onClick={onRetry}
          className="text-sm font-medium underline hover:no-underline"
          aria-label="Retry"
        >
          Retry
        </button>
        <button
          onClick={onDismiss}
          className="text-sm font-medium underline hover:no-underline"
          aria-label="Dismiss"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}
