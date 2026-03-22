/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'

import { loadLeaderboards, loadSettings, saveLeaderboard, saveSettings } from '../lib/storage'
import type { ArcadeState, GameId, LeaderboardEntry } from '../types/arcade'

type Action =
  | { type: 'set-audio'; enabled: boolean }
  | { type: 'set-reduced-motion'; enabled: boolean }
  | { type: 'set-active-game'; gameId: GameId | null }
  | { type: 'start-warp'; fromGame: GameId | null; toGame: GameId | null }
  | { type: 'end-warp' }
  | { type: 'submit-score'; gameId: GameId; entry: LeaderboardEntry }

interface ArcadeStoreValue {
  state: ArcadeState
  actions: {
    setAudioEnabled: (enabled: boolean) => void
    setReducedMotion: (enabled: boolean) => void
    setActiveGame: (gameId: GameId | null) => void
    startWarp: (fromGame: GameId | null, toGame: GameId | null) => void
    endWarp: () => void
    submitScore: (gameId: GameId, score: number, name?: string) => void
  }
}

const ArcadeStoreContext = createContext<ArcadeStoreValue | null>(null)

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function createInitialState(): ArcadeState {
  const defaultReducedMotion = prefersReducedMotion()
  return {
    settings: loadSettings(defaultReducedMotion),
    activeGame: null,
    transition: {
      isWarping: false,
      fromGame: null,
      toGame: null,
    },
    leaderboards: loadLeaderboards(),
  }
}

function reducer(state: ArcadeState, action: Action): ArcadeState {
  switch (action.type) {
    case 'set-audio':
      if (state.settings.audioEnabled === action.enabled) {
        return state
      }
      return {
        ...state,
        settings: { ...state.settings, audioEnabled: action.enabled },
      }
    case 'set-reduced-motion':
      if (state.settings.reducedMotion === action.enabled) {
        return state
      }
      return {
        ...state,
        settings: { ...state.settings, reducedMotion: action.enabled },
      }
    case 'set-active-game':
      if (state.activeGame === action.gameId) {
        return state
      }
      return {
        ...state,
        activeGame: action.gameId,
      }
    case 'start-warp':
      return {
        ...state,
        transition: {
          isWarping: true,
          fromGame: action.fromGame,
          toGame: action.toGame,
        },
      }
    case 'end-warp':
      return {
        ...state,
        transition: {
          isWarping: false,
          fromGame: null,
          toGame: null,
        },
      }
    case 'submit-score': {
      const previous = state.leaderboards[action.gameId]
      const nextEntries = [...previous, action.entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 1)

      return {
        ...state,
        leaderboards: {
          ...state.leaderboards,
          [action.gameId]: nextEntries,
        },
      }
    }
    default:
      return state
  }
}

export function ArcadeStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState)

  useEffect(() => {
    saveSettings(state.settings)
  }, [state.settings])

  useEffect(() => {
    Object.entries(state.leaderboards).forEach(([gameId, entries]) => {
      saveLeaderboard(gameId as GameId, entries)
    })
  }, [state.leaderboards])

  const actions = useMemo<ArcadeStoreValue['actions']>(
    () => ({
      setAudioEnabled: (enabled) => dispatch({ type: 'set-audio', enabled }),
      setReducedMotion: (enabled) => dispatch({ type: 'set-reduced-motion', enabled }),
      setActiveGame: (gameId) => dispatch({ type: 'set-active-game', gameId }),
      startWarp: (fromGame, toGame) => dispatch({ type: 'start-warp', fromGame, toGame }),
      endWarp: () => dispatch({ type: 'end-warp' }),
      submitScore: (gameId, score, name = 'PLAYER') => {
        dispatch({
          type: 'submit-score',
          gameId,
          entry: {
            name,
            score,
            timestamp: Date.now(),
          },
        })
      },
    }),
    [],
  )

  const value = useMemo<ArcadeStoreValue>(
    () => ({
      state,
      actions,
    }),
    [actions, state],
  )

  return <ArcadeStoreContext.Provider value={value}>{children}</ArcadeStoreContext.Provider>
}

export function useArcadeStore() {
  const context = useContext(ArcadeStoreContext)
  if (!context) {
    throw new Error('useArcadeStore must be used inside ArcadeStoreProvider')
  }
  return context
}
