import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Button } from './button'
import type { ButtonVariant } from './button'

type RecordDialogProps = {
  title: string
  submitLabel?: string
  submitVariant?: ButtonVariant
  onSubmit?: (data: FormData) => Promise<void>
  onClose: () => void
  children: ReactNode
}

export function RecordDialog({
  title,
  submitLabel,
  submitVariant,
  onSubmit,
  onClose,
  children,
}: RecordDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const formId = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
    }
  }, [])

  function close() {
    dialog.current?.close()
    onClose()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!onSubmit || pending) return

    const data = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      await onSubmit(data)
      close()
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Unable to save changes.',
      )
      setPending(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        if (!pending) close()
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden rounded-sm border border-border bg-panel text-ink shadow-xl backdrop:bg-black/60 open:flex"
    >
      <header className="shrink-0 border-b border-border px-5 py-4 sm:px-8">
        <h2 id={titleId} className="display-title text-2xl font-bold">
          {title}
        </h2>
      </header>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8">
        {onSubmit ? (
          <form id={formId} method="post" onSubmit={submit} aria-busy={pending}>
            <fieldset className="space-y-4" disabled={pending}>
              {children}
            </fieldset>
          </form>
        ) : (
          children
        )}
      </div>
      <footer className="shrink-0 border-t border-border px-5 py-4 sm:px-8">
        {error && (
          <p className="mb-3 text-sm text-ruby" role="alert">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          {onSubmit ? (
            <>
              <Button variant="secondary" disabled={pending} onClick={close}>
                Cancel
              </Button>
              <Button
                form={formId}
                type="submit"
                variant={submitVariant}
                disabled={pending}
              >
                {pending ? 'Working…' : submitLabel}
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={close}>
              Close
            </Button>
          )}
        </div>
      </footer>
    </dialog>
  )
}
