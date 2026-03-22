import type { PointerEventHandler } from 'react'

interface TouchControl {
  id: string
  label: string
  onDown: PointerEventHandler<HTMLButtonElement>
  onUp?: PointerEventHandler<HTMLButtonElement>
}

export function TouchControls({ controls }: { controls: TouchControl[] }) {
  return (
    <div className="touch-controls" aria-label="Touch controls">
      {controls.map((control) => (
        <button
          key={control.id}
          className="touch-controls__button"
          onPointerDown={control.onDown}
          onPointerUp={control.onUp}
          onPointerLeave={control.onUp}
          type="button"
        >
          {control.label}
        </button>
      ))}
    </div>
  )
}
