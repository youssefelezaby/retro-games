import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { TouchControls } from '../components/games/TouchControls'
import { arcadeAudio } from '../lib/audio'
import type { GameMode } from '../types/arcade'
import type { ArcadeGameProps } from './types'

const WIDTH = 640
const HEIGHT = 360
const PADDLE_H = 84
const PADDLE_W = 12
const WIN_SCORE = 7

export function PongGame({ onTelemetry, onFinish, audioEnabled }: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)

  const playerYRef = useRef(HEIGHT / 2 - PADDLE_H / 2)
  const aiYRef = useRef(HEIGHT / 2 - PADDLE_H / 2)
  const ballRef = useRef({ x: WIDTH / 2, y: HEIGHT / 2, vx: 4.4, vy: 2.8 })

  const controlsRef = useRef({ up: false, down: false })
  const touchRef = useRef({ up: false, down: false })

  const [mode, setMode] = useState<GameMode>('playing')
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAiScore] = useState(0)
  const [rally, setRally] = useState(1)
  const finishedRef = useRef(false)

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) {
      return
    }

    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    ctx.fillStyle = '#090f24'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    ctx.strokeStyle = 'rgba(91, 201, 255, 0.35)'
    ctx.setLineDash([6, 10])
    ctx.beginPath()
    ctx.moveTo(WIDTH / 2, 0)
    ctx.lineTo(WIDTH / 2, HEIGHT)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#5bc9ff'
    ctx.fillRect(18, playerYRef.current, PADDLE_W, PADDLE_H)
    ctx.fillStyle = '#ffd64a'
    ctx.fillRect(WIDTH - 18 - PADDLE_W, aiYRef.current, PADDLE_W, PADDLE_H)

    ctx.fillStyle = '#f5f8ff'
    ctx.beginPath()
    ctx.arc(ballRef.current.x, ballRef.current.y, 7, 0, Math.PI * 2)
    ctx.fill()

    ctx.font = '600 24px Orbitron, sans-serif'
    ctx.fillStyle = '#d8e6ff'
    ctx.fillText(`${playerScore}`, WIDTH / 2 - 56, 36)
    ctx.fillText(`${aiScore}`, WIDTH / 2 + 34, 36)
  }, [aiScore, playerScore])

  const resetBall = useCallback((towardPlayer: boolean) => {
    ballRef.current = {
      x: WIDTH / 2,
      y: HEIGHT / 2,
      vx: towardPlayer ? -4.3 : 4.3,
      vy: (Math.random() - 0.5) * 5,
    }
  }, [])

  const resetGame = useCallback(() => {
    playerYRef.current = HEIGHT / 2 - PADDLE_H / 2
    aiYRef.current = HEIGHT / 2 - PADDLE_H / 2
    resetBall(false)
    finishedRef.current = false
    setMode('playing')
    setPlayerScore(0)
    setAiScore(0)
    setRally(1)
  }, [resetBall])

  useEffect(() => {
    const totalScore = playerScore * 100 + rally
    onTelemetry({
      mode,
      score: totalScore,
      lives: Math.max(0, WIN_SCORE - aiScore),
      level: rally,
    })
  }, [aiScore, mode, onTelemetry, playerScore, rally])

  useEffect(() => {
    if ((mode === 'clear' || mode === 'gameover') && !finishedRef.current) {
      finishedRef.current = true
      onFinish({ mode, score: playerScore * 100 + rally * 5 })
    }
  }, [mode, onFinish, playerScore, rally])

  useEffect(() => {
    draw()
  }, [draw, mode])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'arrowup' || key === 'w') {
        controlsRef.current.up = true
      }
      if (key === 'arrowdown' || key === 's') {
        controlsRef.current.down = true
      }
      if (key === ' ') {
        event.preventDefault()
        setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current))
      }
      if (key === 'r') {
        event.preventDefault()
        resetGame()
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'arrowup' || key === 'w') {
        controlsRef.current.up = false
      }
      if (key === 'arrowdown' || key === 's') {
        controlsRef.current.down = false
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [resetGame])

  useEffect(() => {
    if (mode !== 'playing') {
      if (animRef.current) {
        window.cancelAnimationFrame(animRef.current)
      }
      return
    }

    const loop = () => {
      const moveUp = controlsRef.current.up || touchRef.current.up
      const moveDown = controlsRef.current.down || touchRef.current.down

      if (moveUp) {
        playerYRef.current -= 6
      }
      if (moveDown) {
        playerYRef.current += 6
      }
      playerYRef.current = Math.max(0, Math.min(HEIGHT - PADDLE_H, playerYRef.current))

      aiYRef.current += Math.sign(ballRef.current.y - (aiYRef.current + PADDLE_H / 2)) * 4
      aiYRef.current = Math.max(0, Math.min(HEIGHT - PADDLE_H, aiYRef.current))

      ballRef.current.x += ballRef.current.vx
      ballRef.current.y += ballRef.current.vy

      if (ballRef.current.y < 8 || ballRef.current.y > HEIGHT - 8) {
        ballRef.current.vy *= -1
        if (audioEnabled) {
          arcadeAudio.playGameEvent('pong', 'hit')
        }
      }

      const hitsPlayer =
        ballRef.current.x - 7 <= 18 + PADDLE_W &&
        ballRef.current.y >= playerYRef.current &&
        ballRef.current.y <= playerYRef.current + PADDLE_H

      if (hitsPlayer && ballRef.current.vx < 0) {
        ballRef.current.vx *= -1.04
        ballRef.current.vy += (ballRef.current.y - (playerYRef.current + PADDLE_H / 2)) * 0.03
        setRally((value) => value + 1)
        if (audioEnabled) {
          arcadeAudio.playGameEvent('pong', 'action')
        }
      }

      const hitsAi =
        ballRef.current.x + 7 >= WIDTH - 18 - PADDLE_W &&
        ballRef.current.y >= aiYRef.current &&
        ballRef.current.y <= aiYRef.current + PADDLE_H

      if (hitsAi && ballRef.current.vx > 0) {
        ballRef.current.vx *= -1.04
        ballRef.current.vy += (ballRef.current.y - (aiYRef.current + PADDLE_H / 2)) * 0.03
        if (audioEnabled) {
          arcadeAudio.playGameEvent('pong', 'hit')
        }
      }

      if (ballRef.current.x < -20) {
        setAiScore((value) => {
          const next = value + 1
          if (next >= WIN_SCORE) {
            setMode('gameover')
          }
          return next
        })
        resetBall(false)
      }

      if (ballRef.current.x > WIDTH + 20) {
        setPlayerScore((value) => {
          const next = value + 1
          if (next >= WIN_SCORE) {
            setMode('clear')
          }
          return next
        })
        resetBall(true)
        if (audioEnabled) {
          arcadeAudio.playGameEvent('pong', 'action')
        }
      }

      draw()
      animRef.current = window.requestAnimationFrame(loop)
    }

    animRef.current = window.requestAnimationFrame(loop)

    return () => {
      if (animRef.current) {
        window.cancelAnimationFrame(animRef.current)
      }
    }
  }, [audioEnabled, draw, mode, resetBall])

  const controls = useMemo(
    () => [
      {
        id: 'up',
        label: 'UP',
        onDown: () => {
          touchRef.current.up = true
        },
        onUp: () => {
          touchRef.current.up = false
        },
      },
      {
        id: 'down',
        label: 'DOWN',
        onDown: () => {
          touchRef.current.down = true
        },
        onUp: () => {
          touchRef.current.down = false
        },
      },
      {
        id: 'pause',
        label: mode === 'paused' ? 'RESUME' : 'PAUSE',
        onDown: () => setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current)),
      },
      {
        id: 'restart',
        label: 'RESTART',
        onDown: resetGame,
      },
    ],
    [mode, resetGame],
  )

  return (
    <div className="arcade-game-panel">
      <canvas
        ref={canvasRef}
        className="arcade-game-canvas arcade-game-canvas--wide"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label="Pong gameplay"
      />
      <div className="game-panel__status">
        <span>{mode === 'playing' ? 'RUNNING' : mode.toUpperCase()}</span>
        <span>
          {playerScore} - {aiScore}
        </span>
      </div>
      <TouchControls controls={controls} />
    </div>
  )
}
