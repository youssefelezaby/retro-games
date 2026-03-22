import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'

import { CabinetDecor } from '../components/chrome/CabinetDecor'
import { gameMap } from '../data/games'
import { BreakoutGame } from '../games/BreakoutGame'
import { PongGame } from '../games/PongGame'
import { SnakeGame } from '../games/SnakeGame'
import { SpaceInvadersGame } from '../games/SpaceInvadersGame'
import { TetrisGame } from '../games/TetrisGame'
import type { GameRuntimeTelemetry } from '../games/types'
import { arcadeAudio } from '../lib/audio'
import { useWarpNavigate } from '../hooks/useWarpNavigate'
import { useArcadeStore } from '../state/ArcadeStore'
import type { GameId, GameSessionState } from '../types/arcade'

const gameComponents = {
  snake: SnakeGame,
  pong: PongGame,
  breakout: BreakoutGame,
  'space-invaders': SpaceInvadersGame,
  tetris: TetrisGame,
} as const

export function GamePlayPage() {
  const { id } = useParams()
  const gameId = id as GameId | undefined
  const game = gameId ? gameMap[gameId] : undefined
  const GameComponent = gameId ? gameComponents[gameId] : undefined

  const {
    state: { settings },
    actions,
  } = useArcadeStore()

  const warpNavigate = useWarpNavigate()

  const [runSeed, setRunSeed] = useState(0)
  const [session, setSession] = useState<GameSessionState>({
    mode: 'playing',
    score: 0,
    lives: 3,
    level: 1,
  })
  const submittedRef = useRef(false)

  useEffect(() => {
    if (!gameId || !game) {
      return
    }

    actions.setActiveGame(gameId)
    arcadeAudio.setEnabled(settings.audioEnabled)
    submittedRef.current = false
  }, [actions, game, gameId, settings.audioEnabled])

  const statusText = useMemo(() => {
    if (session.mode === 'clear') {
      return 'Stage Cleared'
    }
    if (session.mode === 'gameover') {
      return 'Game Over'
    }
    if (session.mode === 'paused') {
      return 'Paused'
    }
    return 'Live Run'
  }, [session.mode])

  const onTelemetry = useCallback((state: GameRuntimeTelemetry) => {
    setSession((previous) => {
      const next = { ...previous, ...state }
      if (
        next.mode === previous.mode &&
        next.score === previous.score &&
        next.lives === previous.lives &&
        next.level === previous.level
      ) {
        return previous
      }
      return next
    })
  }, [])

  const onFinish = useCallback(({ mode, score }: { mode: 'gameover' | 'clear'; score: number }) => {
    if (!game) {
      return
    }

    if (!submittedRef.current) {
      actions.submitScore(game.id, score)
      submittedRef.current = true
    }

    if (mode === 'clear') {
      arcadeAudio.playGameEvent(game.id, 'clear')
    } else {
      arcadeAudio.playGameOver()
    }
  }, [actions, game])

  if (!gameId || !game || !GameComponent) {
    return <Navigate to="/hub" replace />
  }

  return (
    <motion.main
      className="game-play"
      style={{
        ['--game-bg' as string]: game.theme.bg,
        ['--game-bg-2' as string]: game.theme.bg2,
        ['--game-accent' as string]: game.theme.accent,
        ['--game-surface' as string]: game.theme.surface,
        ['--game-text' as string]: game.theme.text,
        ['--game-stripe' as string]: game.theme.stripe,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <CabinetDecor accent={game.theme.accent} />

      <section className="game-play__hud" aria-label="Gameplay status">
        <div>
          <p className="hud-label">WORLD</p>
          <strong>{game.title}</strong>
        </div>
        <div>
          <p className="hud-label">SCORE</p>
          <strong>{session.score}</strong>
        </div>
        <div>
          <p className="hud-label">STATE</p>
          <strong>{statusText}</strong>
        </div>
        <div>
          <p className="hud-label">LIVES</p>
          <strong>{session.lives ?? '-'}</strong>
        </div>
        <div>
          <p className="hud-label">LEVEL</p>
          <strong>{session.level ?? '-'}</strong>
        </div>
      </section>

      <section className="game-play__controls" aria-label="Gameplay controls">
        <button
          className="arcade-button"
          onClick={() => {
            submittedRef.current = false
            setSession({ mode: 'playing', score: 0, lives: 3, level: 1 })
            setRunSeed((value) => value + 1)
          }}
          type="button"
        >
          Restart Run
        </button>
        <button
          className="arcade-button arcade-button--ghost"
          onClick={() => {
            warpNavigate(`/game/${game.id}/menu`, undefined, game.id)
          }}
          type="button"
        >
          Back To Menu
        </button>
        <button
          className="arcade-button arcade-button--ghost"
          onClick={() => {
            warpNavigate('/hub')
          }}
          type="button"
        >
          Switch Cabinet
        </button>
      </section>

      <section className="game-play__stage">
        <GameComponent
          key={`${game.id}-${runSeed}`}
          onFinish={onFinish}
          onTelemetry={onTelemetry}
          audioEnabled={settings.audioEnabled}
        />
      </section>
    </motion.main>
  )
}
