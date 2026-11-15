"use client"
import { useEffect, useRef } from "react"
import { X } from "lucide-react"

/** Centred overlay dialog: closes on Esc or backdrop click, focuses itself on open. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-inverse-surface/60 backdrop-blur-xs p-margin" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`bg-surface-container-lowest rounded-xl w-full ${wide ? "max-w-2xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col outline-none`}
      >
        <div className="p-space-md bg-surface-container-low flex items-center justify-between sticky top-0">
          <h4 className="font-display text-title-md text-on-surface">{title}</h4>
          <button type="button" onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-container text-on-surface-variant">
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
