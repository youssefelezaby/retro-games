import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { TouchControls } from '../components/games/TouchControls'
import { arcadeAudio } from '../lib/audio'
import type { ArcadeGameProps } from './types'
import type { GameMode } from '../types/arcade'

const BOARD_SIZE = 20
const CELL_SIZE = 18
const CANVAS_SIZE = BOARD_SIZE * CELL_SIZE

interface Point {
  x: number
  y: number
}

const initialSnake: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
]

const initialDirection: Point = { x: 1, y: 0 }

function randomFood(snake: Point[]): Point {
  let food: Point = { x: 6, y: 6 }
  let attempts = 0
  while (attempts < 1000) {
    const candidate = {
      x: Math.floor(Math.random() * BOARD_SIZE),
      y: Math.floor(Math.random() * BOARD_SIZE),
    }
    const occupied = snake.some((part) => part.x === candidate.x && part.y === candidate.y)
    if (!occupied) {
      food = candidate
      break
    }
    attempts += 1
  }
  return food
}

function isOpposite(current: Point, next: Point) {
  return current.x + next.x === 0 && current.y + next.y === 0
}

export function SnakeGame({ onTelemetry, onFinish, audioEnabled }: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const snakeRef = useRef<Point[]>([...initialSnake])
  const directionRef = useRef<Point>({ ...initialDirection })
  const queuedDirectionRef = useRef<Point>({ ...initialDirection })
  const foodRef = useRef<Point>(randomFood(initialSnake))

  const [score, setScore] = useState(0)
  const [mode, setMode] = useState<GameMode>('playing')
  const [lives] = useState(1)
  const [, setFrame] = useState(0)

  const finishedRef = useRef(false)

  const drawBoard = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) {
      return
    }

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)
    ctx.fillStyle = '#081312'
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

    ctx.strokeStyle = 'rgba(37, 255, 182, 0.08)'
    for (let i = 0; i <= BOARD_SIZE; i += 1) {
      const pos = i * CELL_SIZE
      ctx.beginPath()
      ctx.moveTo(pos, 0)
      ctx.lineTo(pos, CANVAS_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, pos)
      ctx.lineTo(CANVAS_SIZE, pos)
      ctx.stroke()
    }

    const food = foodRef.current
    ctx.fillStyle = '#ffd84f'
    ctx.shadowColor = '#ffd84f'
    ctx.shadowBlur = 10
    ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4)

    ctx.shadowBlur = 0
    snakeRef.current.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? '#6bffbd' : '#20f09a'
      ctx.fillRect(part.x * CELL_SIZE + 1, part.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2)
    })
  }, [])

  const resetRun = useCallback(() => {
    snakeRef.current = [...initialSnake]
    directionRef.current = { ...initialDirection }
    queuedDirectionRef.current = { ...initialDirection }
    foodRef.current = randomFood(initialSnake)
    finishedRef.current = false
    setScore(0)
    setMode('playing')
    setFrame((value) => value + 1)
  }, [])

  useEffect(() => {
    onTelemetry({
      mode,
      score,
      lives,
      level: Math.floor(score / 60) + 1,
    })
  }, [lives, mode, onTelemetry, score])

  useEffect(() => {
    if ((mode === 'gameover' || mode === 'clear') && !finishedRef.current) {
      finishedRef.current = true
      onFinish({ mode, score })
    }
  }, [mode, onFinish, score])

  useEffect(() => {
    drawBoard()
  }, [drawBoard, mode, score])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()

      if (key === ' ') {
        event.preventDefault()
        setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current))
        return
      }

      if (key === 'r') {
        event.preventDefault()
        resetRun()
        return
      }

      const nextDirection =
        key === 'arrowup' || key === 'w'
          ? { x: 0, y: -1 }
          : key === 'arrowdown' || key === 's'
            ? { x: 0, y: 1 }
            : key === 'arrowleft' || key === 'a'
              ? { x: -1, y: 0 }
              : key === 'arrowright' || key === 'd'
                ? { x: 1, y: 0 }
                : null

      if (!nextDirection) {
        return
      }

      const currentDirection = queuedDirectionRef.current
      if (!isOpposite(currentDirection, nextDirection)) {
        queuedDirectionRef.current = nextDirection
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [resetRun])

  useEffect(() => {
    if (mode !== 'playing') {
      return
    }

    const tickRate = Math.max(70, 150 - Math.floor(score / 10) * 3)

    const timer = window.setInterval(() => {
      const snake = snakeRef.current
      const direction = queuedDirectionRef.current
      directionRef.current = direction

      const nextHead = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y,
      }

      const hitWall =
        nextHead.x < 0 || nextHead.x >= BOARD_SIZE || nextHead.y < 0 || nextHead.y >= BOARD_SIZE

      const hitSelf = snake.some((part) => part.x === nextHead.x && part.y === nextHead.y)

      if (hitWall || hitSelf) {
        setMode('gameover')
        return
      }

      const nextSnake = [nextHead, ...snake]
      const ateFood = nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y

      if (!ateFood) {
        nextSnake.pop()
      } else {
        if (audioEnabled) {
          arcadeAudio.playGameEvent('snake', 'action')
        }

        setScore((value) => {
          const nextScore = value + 10
          return nextScore
        })

        foodRef.current = randomFood(nextSnake)

        if (nextSnake.length >= BOARD_SIZE * BOARD_SIZE) {
          setMode('clear')
        }
      }

      snakeRef.current = nextSnake
      setFrame((value) => value + 1)
      drawBoard()
    }, tickRate)

    return () => {
      window.clearInterval(timer)
    }
  }, [audioEnabled, drawBoard, mode, score])

  const onDirection = useMemo(
    () => ({
      up: () => {
        const next = { x: 0, y: -1 }
        if (!isOpposite(queuedDirectionRef.current, next)) {
          queuedDirectionRef.current = next
        }
      },
      down: () => {
        const next = { x: 0, y: 1 }
        if (!isOpposite(queuedDirectionRef.current, next)) {
          queuedDirectionRef.current = next
        }
      },
      left: () => {
        const next = { x: -1, y: 0 }
        if (!isOpposite(queuedDirectionRef.current, next)) {
          queuedDirectionRef.current = next
        }
      },
      right: () => {
        const next = { x: 1, y: 0 }
        if (!isOpposite(queuedDirectionRef.current, next)) {
          queuedDirectionRef.current = next
        }
      },
    }),
    [],
  )

  return (
    <div className="arcade-game-panel">
      <canvas
        ref={canvasRef}
        className="arcade-game-canvas"
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        role="img"
        aria-label="Snake game board"
      />
      <div className="game-panel__status">
        <span>{mode === 'playing' ? 'RUNNING' : mode.toUpperCase()}</span>
        <span>Score: {score}</span>
      </div>
      <TouchControls
        controls={[
          { id: 'up', label: 'UP', onDown: onDirection.up },
          { id: 'left', label: 'LEFT', onDown: onDirection.left },
          { id: 'down', label: 'DOWN', onDown: onDirection.down },
          { id: 'right', label: 'RIGHT', onDown: onDirection.right },
          {
            id: 'pause',
            label: mode === 'paused' ? 'RESUME' : 'PAUSE',
            onDown: () => setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current)),
          },
          { id: 'restart', label: 'RESTART', onDown: resetRun },
        ]}
      />
    </div>
  )
}
