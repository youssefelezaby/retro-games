import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { TouchControls } from '../components/games/TouchControls'
import { arcadeAudio } from '../lib/audio'
import type { GameMode } from '../types/arcade'
import type { ArcadeGameProps } from './types'

const WIDTH = 640
const HEIGHT = 420
const PADDLE_WIDTH = 110
const PADDLE_HEIGHT = 14
const BALL_RADIUS = 8

interface Brick {
  x: number
  y: number
  w: number
  h: number
  alive: boolean
  color: string
}

function createBricks(): Brick[] {
  const rows = 6
  const cols = 10
  const gap = 8
  const top = 44
  const brickWidth = (WIDTH - 64 - (cols - 1) * gap) / cols
  const brickHeight = 18
  const colors = ['#ff6de1', '#ff8dd7', '#f9a6ff', '#ffd64a', '#5bc9ff', '#7afbe9']

  const bricks: Brick[] = []

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      bricks.push({
        x: 32 + col * (brickWidth + gap),
        y: top + row * (brickHeight + gap),
        w: brickWidth,
        h: brickHeight,
        alive: true,
        color: colors[row % colors.length],
      })
    }
  }

  return bricks
}

export function BreakoutGame({ onTelemetry, onFinish, audioEnabled }: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef(0)

  const paddleXRef = useRef(WIDTH / 2 - PADDLE_WIDTH / 2)
  const ballRef = useRef({ x: WIDTH / 2, y: HEIGHT - 70, vx: 3.6, vy: -4 })
  const bricksRef = useRef<Brick[]>(createBricks())

  const keyboardRef = useRef({ left: false, right: false })
  const touchRef = useRef({ left: false, right: false })

  const [mode, setMode] = useState<GameMode>('playing')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [level, setLevel] = useState(1)

  const finishedRef = useRef(false)

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) {
      return
    }

    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    ctx.fillStyle = '#17071f'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    ctx.strokeStyle = 'rgba(255, 109, 225, 0.12)'
    for (let y = 0; y <= HEIGHT; y += 26) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(WIDTH, y)
      ctx.stroke()
    }

    bricksRef.current.forEach((brick) => {
      if (!brick.alive) {
        return
      }
      ctx.fillStyle = brick.color
      ctx.fillRect(brick.x, brick.y, brick.w, brick.h)
    })

    ctx.fillStyle = '#ff6de1'
    ctx.fillRect(paddleXRef.current, HEIGHT - 34, PADDLE_WIDTH, PADDLE_HEIGHT)

    ctx.beginPath()
    ctx.fillStyle = '#f7f2ff'
    ctx.arc(ballRef.current.x, ballRef.current.y, BALL_RADIUS, 0, Math.PI * 2)
    ctx.fill()
  }, [])

  const resetBall = useCallback(() => {
    ballRef.current = {
      x: paddleXRef.current + PADDLE_WIDTH / 2,
      y: HEIGHT - 70,
      vx: (Math.random() > 0.5 ? 1 : -1) * 3.6,
      vy: -4,
    }
  }, [])

  const restartGame = useCallback(() => {
    paddleXRef.current = WIDTH / 2 - PADDLE_WIDTH / 2
    bricksRef.current = createBricks()
    resetBall()
    setMode('playing')
    setScore(0)
    setLives(3)
    setLevel(1)
    finishedRef.current = false
  }, [resetBall])

  useEffect(() => {
    onTelemetry({ mode, score, lives, level })
  }, [level, lives, mode, onTelemetry, score])

  useEffect(() => {
    if ((mode === 'clear' || mode === 'gameover') && !finishedRef.current) {
      finishedRef.current = true
      onFinish({ mode, score })
    }
  }, [mode, onFinish, score])

  useEffect(() => {
    draw()
  }, [draw, mode])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'arrowleft' || key === 'a') {
        keyboardRef.current.left = true
      }
      if (key === 'arrowright' || key === 'd') {
        keyboardRef.current.right = true
      }
      if (key === ' ') {
        event.preventDefault()
        setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current))
      }
      if (key === 'r') {
        event.preventDefault()
        restartGame()
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'arrowleft' || key === 'a') {
        keyboardRef.current.left = false
      }
      if (key === 'arrowright' || key === 'd') {
        keyboardRef.current.right = false
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [restartGame])

  useEffect(() => {
    if (mode !== 'playing') {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      return
    }

    const loop = () => {
      if (keyboardRef.current.left || touchRef.current.left) {
        paddleXRef.current -= 7
      }
      if (keyboardRef.current.right || touchRef.current.right) {
        paddleXRef.current += 7
      }
      paddleXRef.current = Math.max(8, Math.min(WIDTH - PADDLE_WIDTH - 8, paddleXRef.current))

      ballRef.current.x += ballRef.current.vx
      ballRef.current.y += ballRef.current.vy

      if (ballRef.current.x <= BALL_RADIUS || ballRef.current.x >= WIDTH - BALL_RADIUS) {
        ballRef.current.vx *= -1
        if (audioEnabled) {
          arcadeAudio.playGameEvent('breakout', 'hit')
        }
      }

      if (ballRef.current.y <= BALL_RADIUS) {
        ballRef.current.vy *= -1
        if (audioEnabled) {
          arcadeAudio.playGameEvent('breakout', 'hit')
        }
      }

      const hitsPaddle =
        ballRef.current.y + BALL_RADIUS >= HEIGHT - 34 &&
        ballRef.current.y + BALL_RADIUS <= HEIGHT - 20 &&
        ballRef.current.x >= paddleXRef.current &&
        ballRef.current.x <= paddleXRef.current + PADDLE_WIDTH &&
        ballRef.current.vy > 0

      if (hitsPaddle) {
        const offset = (ballRef.current.x - (paddleXRef.current + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2)
        ballRef.current.vx = offset * 5.4
        ballRef.current.vy = -Math.abs(ballRef.current.vy)
        if (audioEnabled) {
          arcadeAudio.playGameEvent('breakout', 'action')
        }
      }

      for (const brick of bricksRef.current) {
        if (!brick.alive) {
          continue
        }

        const withinX = ballRef.current.x + BALL_RADIUS >= brick.x && ballRef.current.x - BALL_RADIUS <= brick.x + brick.w
        const withinY = ballRef.current.y + BALL_RADIUS >= brick.y && ballRef.current.y - BALL_RADIUS <= brick.y + brick.h

        if (withinX && withinY) {
          brick.alive = false
          ballRef.current.vy *= -1

          setScore((value) => value + 15)
          setLevel((value) => Math.floor((value * 10 + 1) / 10))

          if (audioEnabled) {
            arcadeAudio.playGameEvent('breakout', 'action')
          }
          break
        }
      }

      const aliveBricks = bricksRef.current.filter((brick) => brick.alive).length
      if (aliveBricks === 0) {
        setMode('clear')
      }

      if (ballRef.current.y > HEIGHT + 30) {
        setLives((value) => {
          const next = value - 1
          if (next <= 0) {
            setMode('gameover')
          } else {
            resetBall()
          }
          return next
        })
      }

      draw()
      animationRef.current = requestAnimationFrame(loop)
    }

    animationRef.current = requestAnimationFrame(loop)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [audioEnabled, draw, mode, resetBall])

  const controls = useMemo(
    () => [
      {
        id: 'left',
        label: 'LEFT',
        onDown: () => {
          touchRef.current.left = true
        },
        onUp: () => {
          touchRef.current.left = false
        },
      },
      {
        id: 'right',
        label: 'RIGHT',
        onDown: () => {
          touchRef.current.right = true
        },
        onUp: () => {
          touchRef.current.right = false
        },
      },
      {
        id: 'pause',
        label: mode === 'paused' ? 'RESUME' : 'PAUSE',
        onDown: () => setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current)),
      },
      { id: 'restart', label: 'RESTART', onDown: restartGame },
    ],
    [mode, restartGame],
  )

  return (
    <div className="arcade-game-panel">
      <canvas
        ref={canvasRef}
        className="arcade-game-canvas arcade-game-canvas--wide"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label="Breakout gameplay"
      />
      <div className="game-panel__status">
        <span>{mode === 'playing' ? 'RUNNING' : mode.toUpperCase()}</span>
        <span>Lives: {Math.max(0, lives)}</span>
      </div>
      <TouchControls controls={controls} />
    </div>
  )
}
