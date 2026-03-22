import type { CSSProperties } from 'react'

export function CabinetDecor({ accent }: { accent: string }) {
  const style = { '--cabinet-accent': accent } as CSSProperties

  return (
    <div className="cabinet-decor" aria-hidden>
      <div className="cabinet-decor__machine cabinet-decor__machine--left" style={style} />
      <div className="cabinet-decor__machine cabinet-decor__machine--right" style={style} />
      <div className="cabinet-decor__machine cabinet-decor__machine--rear" style={style} />
    </div>
  )
}
