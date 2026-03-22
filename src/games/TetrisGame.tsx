import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { TouchControls } from '../components/games/TouchControls'
import { arcadeAudio } from '../lib/audio'
import type { GameMode } from '../types/arcade'
import type { ArcadeGameProps } from './types'

const COLS = 10
const ROWS = 20
const CELL = 24
const WIDTH = COLS * CELL
const HEIGHT = ROWS * CELL

type Board = number[][]

interface Piece {
  matrix: number[][]
  x: number
  y: number
  color: number
}

const SHAPES: number[][][] = [
  [
    [1, 1, 1, 1],
  ],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
  [
    [1, 0, 0],
    [1, 1, 1],
  ],
  [
    [0, 0, 1],
    [1, 1, 1],
  ],
]

function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0))
}

function randomPiece(): Piece {
  const index = Math.floor(Math.random() * SHAPES.length)
  const matrix = SHAPES[index].map((row) => [...row])
  return {
    matrix,
    x: Math.floor(COLS / 2) - Math.ceil(matrix[0].length / 2),
    y: 0,
    color: index + 1,
  }
}

function rotateMatrix(matrix: number[][]): number[][] {
  return matrix[0].map((_, columnIndex) => matrix.map((row) => row[columnIndex]).reverse())
}

function collides(board: Board, piece: Piece): boolean {
  for (let row = 0; row < piece.matrix.length; row += 1) {
    for (let col = 0; col < piece.matrix[row].length; col += 1) {
      if (!piece.matrix[row][col]) {
        continue
      }

      const nextX = piece.x + col
      const nextY = piece.y + row

      if (nextX < 0 || nextX >= COLS || nextY >= ROWS) {
        return true
      }

      if (nextY >= 0 && board[nextY][nextX]) {
        return true
      }
    }
  }

  return false
}

function merge(board: Board, piece: Piece): Board {
  const next = board.map((row) => [...row])

  for (let row = 0; row < piece.matrix.length; row += 1) {
    for (let col = 0; col < piece.matrix[row].length; col += 1) {
      if (!piece.matrix[row][col]) {
        continue
      }
      const y = piece.y + row
      const x = piece.x + col
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
        next[y][x] = piece.color
      }
    }
  }

  return next
}

function clearFilledLines(board: Board) {
  const remaining = board.filter((row) => row.some((cell) => cell === 0))
  const lines = ROWS - remaining.length

  while (remaining.length < ROWS) {
    remaining.unshift(Array(COLS).fill(0))
  }

  return {
    board: remaining,
    lines,
  }
}

const COLORS = ['#000000', '#5bc9ff', '#ffd64a', '#ff6de1', '#7afbe9', '#ff8344', '#8a7bff', '#44f0a2']

export function TetrisGame({ onTelemetry, onFinish, audioEnabled }: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boardRef = useRef<Board>(createBoard())
  const pieceRef = useRef<Piece>(randomPiece())
  const frameRef = useRef(0)

  const [mode, setMode] = useState<GameMode>('playing')
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [linesCleared, setLinesCleared] = useState(0)

  const finishedRef = useRef(false)

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) {
      return
    }

    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    ctx.fillStyle = '#0a0f22'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    for (let y = 0; y < ROWS; y += 1) {
      for (let x = 0; x < COLS; x += 1) {
        const value = boardRef.current[y][x]
        if (!value) {
          ctx.strokeStyle = 'rgba(255, 214, 74, 0.08)'
          ctx.strokeRect(x * CELL, y * CELL, CELL, CELL)
          continue
        }
        ctx.fillStyle = COLORS[value]
        ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2)
      }
    }

    const current = pieceRef.current
    for (let row = 0; row < current.matrix.length; row += 1) {
      for (let col = 0; col < current.matrix[row].length; col += 1) {
        if (!current.matrix[row][col]) {
          continue
        }
        const x = (current.x + col) * CELL
        const y = (current.y + row) * CELL
        ctx.fillStyle = COLORS[current.color]
        ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2)
      }
    }
  }, [])

  const spawnPiece = useCallback(() => {
    const piece = randomPiece()
    if (collides(boardRef.current, piece)) {
      setMode('gameover')
      return false
    }
    pieceRef.current = piece
    return true
  }, [])

  const lockPiece = useCallback(() => {
    boardRef.current = merge(boardRef.current, pieceRef.current)

    const { board: nextBoard, lines } = clearFilledLines(boardRef.current)
    boardRef.current = nextBoard

    if (lines > 0) {
      setLinesCleared((value) => value + lines)
      setScore((value) => value + lines * 120)
      setLevel((value) => Math.max(value, Math.min(12, 1 + Math.floor((linesCleared + lines) / 4))))
      if (audioEnabled) {
        arcadeAudio.playGameEvent('tetris', 'action')
      }
    }

    const spawned = spawnPiece()
    if (!spawned) {
      return
    }

    if (linesCleared + lines >= 20) {
      setMode('clear')
    }
  }, [audioEnabled, linesCleared, spawnPiece])

  const drop = useCallback(() => {
    const moved = {
      ...pieceRef.current,
      y: pieceRef.current.y + 1,
    }

    if (collides(boardRef.current, moved)) {
      lockPiece()
      return
    }

    pieceRef.current = moved
  }, [lockPiece])

  const moveHorizontal = useCallback((direction: -1 | 1) => {
    const moved = {
      ...pieceRef.current,
      x: pieceRef.current.x + direction,
    }
    if (!collides(boardRef.current, moved)) {
      pieceRef.current = moved
    }
  }, [])

  const rotate = useCallback(() => {
    const rotated = {
      ...pieceRef.current,
      matrix: rotateMatrix(pieceRef.current.matrix),
    }

    if (!collides(boardRef.current, rotated)) {
      pieceRef.current = rotated
      if (audioEnabled) {
        arcadeAudio.playGameEvent('tetris', 'action')
      }
    }
  }, [audioEnabled])

  const reset = useCallback(() => {
    boardRef.current = createBoard()
    pieceRef.current = randomPiece()
    frameRef.current = 0
    finishedRef.current = false

    setMode('playing')
    setScore(0)
    setLevel(1)
    setLinesCleared(0)
  }, [])

  useEffect(() => {
    onTelemetry({
      mode,
      score,
      lives: 1,
      level,
    })
  }, [level, mode, onTelemetry, score])

  useEffect(() => {
    if ((mode === 'clear' || mode === 'gameover') && !finishedRef.current) {
      finishedRef.current = true
      onFinish({ mode, score })
    }
  }, [mode, onFinish, score])

  useEffect(() => {
    draw()
  }, [draw, mode, score, linesCleared])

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
        reset()
        return
      }

      if (mode !== 'playing') {
        return
      }

      if (key === 'arrowleft' || key === 'a') {
        moveHorizontal(-1)
      }
      if (key === 'arrowright' || key === 'd') {
        moveHorizontal(1)
      }
      if (key === 'arrowdown' || key === 's') {
        drop()
      }
      if (key === 'arrowup' || key === 'w') {
        rotate()
      }
      if (key === 'x') {
        for (let i = 0; i < ROWS; i += 1) {
          drop()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drop, mode, moveHorizontal, reset, rotate])

  useEffect(() => {
    if (mode !== 'playing') {
      return
    }

    const speed = Math.max(8, 40 - level * 2)
    const timer = window.setInterval(() => {
      frameRef.current += 1
      if (frameRef.current % speed === 0) {
        drop()
      }
      draw()
    }, 16)

    return () => {
      window.clearInterval(timer)
    }
  }, [draw, drop, level, mode])

  const controls = useMemo(
    () => [
      { id: 'left', label: 'LEFT', onDown: () => moveHorizontal(-1) },
      { id: 'right', label: 'RIGHT', onDown: () => moveHorizontal(1) },
      { id: 'rotate', label: 'ROTATE', onDown: rotate },
      { id: 'down', label: 'DROP', onDown: drop },
      {
        id: 'pause',
        label: mode === 'paused' ? 'RESUME' : 'PAUSE',
        onDown: () => setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current)),
      },
      { id: 'restart', label: 'RESTART', onDown: reset },
    ],
    [drop, mode, moveHorizontal, reset, rotate],
  )

  return (
    <div className="arcade-game-panel">
      <canvas
        ref={canvasRef}
        className="arcade-game-canvas"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label="Tetris gameplay"
      />
      <div className="game-panel__status">
        <span>{mode === 'playing' ? 'RUNNING' : mode.toUpperCase()}</span>
        <span>Lines: {linesCleared}</span>
      </div>
      <TouchControls controls={controls} />
    </div>
  )
}
