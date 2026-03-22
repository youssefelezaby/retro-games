export const GAME_IDS = ['snake', 'pong', 'breakout', 'space-invaders', 'tetris'] as const

export type GameId = (typeof GAME_IDS)[number]

export type GameMode = 'menu' | 'playing' | 'paused' | 'gameover' | 'clear'

export interface ThemeTokens {
  bg: string
  bg2: string
  accent: string
  accentSoft: string
  surface: string
  text: string
  glow: string
  stripe: string
}

export interface GameDefinition {
  id: GameId
  title: string
  tagline: string
  description: string
  lore: string
  controls: string[]
  difficulty: 'Rookie' | 'Arcade' | 'Brutal'
  theme: ThemeTokens
}

export interface GameSessionState {
  mode: GameMode
  score: number
  lives?: number
  level?: number
}

export interface LeaderboardEntry {
  name: string
  score: number
  timestamp: number
}

export interface ArcadeSettings {
  audioEnabled: boolean
  reducedMotion: boolean
}

export interface TransitionState {
  isWarping: boolean
  fromGame: GameId | null
  toGame: GameId | null
}

export type Leaderboards = Record<GameId, LeaderboardEntry[]>

export interface ArcadeState {
  settings: ArcadeSettings
  activeGame: GameId | null
  transition: TransitionState
  leaderboards: Leaderboards
}
