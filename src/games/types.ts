import type { GameMode } from '../types/arcade'

export interface GameRuntimeTelemetry {
  mode: GameMode
  score: number
  lives?: number
  level?: number
}

export interface ArcadeGameProps {
  onTelemetry: (state: GameRuntimeTelemetry) => void
  onFinish: (result: { mode: 'gameover' | 'clear'; score: number }) => void
  audioEnabled: boolean
}
