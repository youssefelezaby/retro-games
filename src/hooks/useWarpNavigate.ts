import { useCallback } from 'react'
import { useNavigate, type NavigateOptions } from 'react-router-dom'

import { useArcadeStore } from '../state/ArcadeStore'
import type { GameId } from '../types/arcade'

export function useWarpNavigate() {
  const navigate = useNavigate()
  const {
    state: { activeGame, settings },
    actions,
  } = useArcadeStore()

  return useCallback(
    (to: string, options?: NavigateOptions, toGame: GameId | null = null) => {
      if (settings.reducedMotion) {
        navigate(to, options)
        return
      }

      // Trigger visual warp but keep routing immediate and deterministic.
      actions.startWarp(activeGame, toGame)
      navigate(to, options)
      window.setTimeout(() => {
        actions.endWarp()
      }, 520)
    },
    [actions, activeGame, navigate, settings.reducedMotion],
  )
}
