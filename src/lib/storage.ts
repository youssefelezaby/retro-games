import { GAME_IDS, type ArcadeSettings, type GameId, type LeaderboardEntry, type Leaderboards } from '../types/arcade'
import { createEmptyLeaderboards } from '../data/games'

const SETTINGS_KEY = 'retroArcade.v1.settings'

function scoreKey(gameId: GameId) {
  return `retroArcade.v1.highScores.${gameId}`
}

function parseJson<T>(value: string | null): T | null {
  if (!value) {
    return null
  }
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function loadSettings(defaultReducedMotion: boolean): ArcadeSettings {
  if (typeof window === 'undefined') {
    return { audioEnabled: true, reducedMotion: defaultReducedMotion }
  }

  const loaded = parseJson<ArcadeSettings>(window.localStorage.getItem(SETTINGS_KEY))
  if (!loaded) {
    return { audioEnabled: true, reducedMotion: defaultReducedMotion }
  }

  return {
    audioEnabled: Boolean(loaded.audioEnabled),
    reducedMotion: typeof loaded.reducedMotion === 'boolean' ? loaded.reducedMotion : defaultReducedMotion,
  }
}

export function saveSettings(settings: ArcadeSettings): void {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadLeaderboards(): Leaderboards {
  if (typeof window === 'undefined') {
    return createEmptyLeaderboards()
  }

  const board = createEmptyLeaderboards()

  GAME_IDS.forEach((id) => {
    const loaded = parseJson<LeaderboardEntry[]>(window.localStorage.getItem(scoreKey(id)))
    board[id] = Array.isArray(loaded)
      ? loaded
          .filter((entry) => entry && typeof entry.score === 'number' && typeof entry.timestamp === 'number')
          .slice(0, 1)
      : []
  })

  return board
}

export function saveLeaderboard(gameId: GameId, entries: LeaderboardEntry[]): void {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(scoreKey(gameId), JSON.stringify(entries.slice(0, 1)))
}
