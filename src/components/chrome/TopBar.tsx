import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

import { arcadeAudio } from '../../lib/audio'
import { useArcadeStore } from '../../state/ArcadeStore'
import { useWarpNavigate } from '../../hooks/useWarpNavigate'

export function TopBar() {
  const location = useLocation()
  const headerRef = useRef<HTMLElement>(null)
  const warpNavigate = useWarpNavigate()
  const {
    state: { settings },
    actions,
  } = useArcadeStore()

  const onRoute = (to: string) => location.pathname === to

  const toggleAudio = () => {
    const next = !settings.audioEnabled
    actions.setAudioEnabled(next)
    arcadeAudio.setEnabled(next)
  }

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) {
      return
    }

    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty('--topbar-height', `${header.offsetHeight}px`)
    }

    updateHeaderHeight()

    const observer = new ResizeObserver(() => updateHeaderHeight())
    observer.observe(header)
    window.addEventListener('resize', updateHeaderHeight)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateHeaderHeight)
    }
  }, [])

  return (
    <header className="topbar" ref={headerRef}>
      <button
        className="topbar__brand"
        onClick={() => {
          warpNavigate('/')
        }}
        type="button"
      >
        RETROVERSE ARCADE
      </button>

      <nav className="topbar__nav" aria-label="Primary">
        <button
          className={`topbar__nav-button ${onRoute('/') ? 'is-active' : ''}`}
          onClick={() => {
            warpNavigate('/')
          }}
          type="button"
        >
          Home
        </button>
        <button
          className={`topbar__nav-button ${onRoute('/hub') ? 'is-active' : ''}`}
          onClick={() => {
            warpNavigate('/hub')
          }}
          type="button"
        >
          Hub
        </button>
      </nav>

      <div className="topbar__controls">
        <button className="topbar__toggle" onClick={toggleAudio} type="button">
          {settings.audioEnabled ? 'Audio: ON' : 'Audio: OFF'}
        </button>
        <button
          className="topbar__toggle"
          onClick={() => actions.setReducedMotion(!settings.reducedMotion)}
          type="button"
        >
          {settings.reducedMotion ? 'Motion: LOW' : 'Motion: FULL'}
        </button>
      </div>
    </header>
  )
}
