import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { TouchControls } from '../components/games/TouchControls'
import { arcadeAudio } from '../lib/audio'
import type { GameMode } from '../types/arcade'
import type { ArcadeGameProps } from './types'

const WIDTH = 640
const HEIGHT = 430
const PLAYER_Y = HEIGHT - 34

interface Enemy {
  x: number
  y: number
  alive: boolean
}

interface Bullet {
  x: number
  y: number
  vy: number
}

function makeEnemies(): Enemy[] {
  const rows = 5
  const cols = 9
  const enemies: Enemy[] = []

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      enemies.push({
        x: 90 + col * 52,
        y: 58 + row * 38,
        alive: true,
      })
    }
  }

  return enemies
}

export function SpaceInvadersGame({ onTelemetry, onFinish, audioEnabled }: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef(0)

  const enemiesRef = useRef<Enemy[]>(makeEnemies())
  const playerBulletsRef = useRef<Bullet[]>([])
  const enemyBulletsRef = useRef<Bullet[]>([])

  const playerXRef = useRef(WIDTH / 2)
  const enemyDirRef = useRef(1)
  const enemySpeedRef = useRef(1)
  const enemyStepTickRef = useRef(0)
  const fireCooldownRef = useRef(0)

  const keyRef = useRef({ left: false, right: false })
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
    ctx.fillStyle = '#140805'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    ctx.strokeStyle = 'rgba(255, 131, 68, 0.16)'
    for (let i = 0; i < 14; i += 1) {
      const y = i * 34
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(WIDTH, y)
      ctx.stroke()
    }

    enemiesRef.current.forEach((enemy) => {
      if (!enemy.alive) {
        return
      }
      ctx.fillStyle = '#ff8344'
      ctx.fillRect(enemy.x - 14, enemy.y - 10, 28, 20)
      ctx.fillStyle = '#ffd9bf'
      ctx.fillRect(enemy.x - 8, enemy.y - 6, 4, 4)
      ctx.fillRect(enemy.x + 4, enemy.y - 6, 4, 4)
    })

    ctx.fillStyle = '#f5f8ff'
    playerBulletsRef.current.forEach((bullet) => {
      ctx.fillRect(bullet.x - 2, bullet.y - 8, 4, 12)
    })

    ctx.fillStyle = '#ffbf9a'
    enemyBulletsRef.current.forEach((bullet) => {
      ctx.fillRect(bullet.x - 2, bullet.y - 6, 4, 10)
    })

    ctx.fillStyle = '#ffcfad'
    ctx.beginPath()
    ctx.moveTo(playerXRef.current, PLAYER_Y - 18)
    ctx.lineTo(playerXRef.current - 18, PLAYER_Y + 10)
    ctx.lineTo(playerXRef.current + 18, PLAYER_Y + 10)
    ctx.closePath()
    ctx.fill()
  }, [])

  const fire = useCallback(() => {
    if (fireCooldownRef.current > 0 || mode !== 'playing') {
      return
    }
    playerBulletsRef.current.push({ x: playerXRef.current, y: PLAYER_Y - 14, vy: -7 })
    fireCooldownRef.current = 14
    if (audioEnabled) {
      arcadeAudio.playGameEvent('space-invaders', 'action')
    }
  }, [audioEnabled, mode])

  const restart = useCallback(() => {
    enemiesRef.current = makeEnemies()
    playerBulletsRef.current = []
    enemyBulletsRef.current = []
    playerXRef.current = WIDTH / 2
    enemyDirRef.current = 1
    enemySpeedRef.current = 1
    enemyStepTickRef.current = 0
    fireCooldownRef.current = 0
    finishedRef.current = false

    setMode('playing')
    setScore(0)
    setLives(3)
    setLevel(1)
  }, [])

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
        keyRef.current.left = true
      }
      if (key === 'arrowright' || key === 'd') {
        keyRef.current.right = true
      }
      if (key === ' ') {
        event.preventDefault()
        fire()
      }
      if (key === 'p') {
        event.preventDefault()
        setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current))
      }
      if (key === 'r') {
        event.preventDefault()
        restart()
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'arrowleft' || key === 'a') {
        keyRef.current.left = false
      }
      if (key === 'arrowright' || key === 'd') {
        keyRef.current.right = false
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [fire, restart])

  useEffect(() => {
    if (mode !== 'playing') {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      return
    }

    const loop = () => {
      if (keyRef.current.left || touchRef.current.left) {
        playerXRef.current -= 6
      }
      if (keyRef.current.right || touchRef.current.right) {
        playerXRef.current += 6
      }
      playerXRef.current = Math.max(24, Math.min(WIDTH - 24, playerXRef.current))

      if (fireCooldownRef.current > 0) {
        fireCooldownRef.current -= 1
      }

      playerBulletsRef.current = playerBulletsRef.current
        .map((bullet) => ({ ...bullet, y: bullet.y + bullet.vy }))
        .filter((bullet) => bullet.y > -20)

      enemyBulletsRef.current = enemyBulletsRef.current
        .map((bullet) => ({ ...bullet, y: bullet.y + bullet.vy }))
        .filter((bullet) => bullet.y < HEIGHT + 20)

      enemyStepTickRef.current += 1
      if (enemyStepTickRef.current >= Math.max(18, 36 - Math.floor(level * 1.4))) {
        enemyStepTickRef.current = 0
        let minX = Number.POSITIVE_INFINITY
        let maxX = Number.NEGATIVE_INFINITY

        enemiesRef.current.forEach((enemy) => {
          if (!enemy.alive) {
            return
          }
          enemy.x += enemyDirRef.current * enemySpeedRef.current * 6
          minX = Math.min(minX, enemy.x)
          maxX = Math.max(maxX, enemy.x)
        })

        if (minX <= 30 || maxX >= WIDTH - 30) {
          enemyDirRef.current *= -1
          enemiesRef.current.forEach((enemy) => {
            if (enemy.alive) {
              enemy.y += 12
            }
          })
        }
      }

      for (const bullet of playerBulletsRef.current) {
        for (const enemy of enemiesRef.current) {
          if (!enemy.alive) {
            continue
          }

          const hit =
            bullet.x >= enemy.x - 16 &&
            bullet.x <= enemy.x + 16 &&
            bullet.y >= enemy.y - 12 &&
            bullet.y <= enemy.y + 12

          if (hit) {
            enemy.alive = false
            bullet.y = -100
            setScore((value) => value + 25)
            if (audioEnabled) {
              arcadeAudio.playGameEvent('space-invaders', 'action')
            }
            break
          }
        }
      }

      const alive = enemiesRef.current.filter((enemy) => enemy.alive)
      if (alive.length > 0 && Math.random() < 0.03) {
        const shooter = alive[Math.floor(Math.random() * alive.length)]
        enemyBulletsRef.current.push({ x: shooter.x, y: shooter.y + 12, vy: 4.2 })
      }

      for (const bullet of enemyBulletsRef.current) {
        const hitPlayer =
          bullet.x >= playerXRef.current - 18 &&
          bullet.x <= playerXRef.current + 18 &&
          bullet.y >= PLAYER_Y - 20 &&
          bullet.y <= PLAYER_Y + 10

        if (hitPlayer) {
          bullet.y = HEIGHT + 100
          setLives((value) => {
            const next = value - 1
            if (next <= 0) {
              setMode('gameover')
            }
            return next
          })
          if (audioEnabled) {
            arcadeAudio.playGameEvent('space-invaders', 'hit')
          }
        }
      }

      const enemyReachedBottom = alive.some((enemy) => enemy.y >= PLAYER_Y - 20)
      if (enemyReachedBottom) {
        setMode('gameover')
      }

      if (alive.length === 0) {
        setMode('clear')
        setLevel((value) => value + 1)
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
  }, [audioEnabled, draw, level, mode])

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
        id: 'shoot',
        label: 'SHOOT',
        onDown: () => fire(),
      },
      {
        id: 'pause',
        label: mode === 'paused' ? 'RESUME' : 'PAUSE',
        onDown: () => setMode((current) => (current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current)),
      },
      { id: 'restart', label: 'RESTART', onDown: restart },
    ],
    [fire, mode, restart],
  )

  return (
    <div className="arcade-game-panel">
      <canvas
        ref={canvasRef}
        className="arcade-game-canvas arcade-game-canvas--wide"
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label="Space invaders gameplay"
      />
      <div className="game-panel__status">
        <span>{mode === 'playing' ? 'RUNNING' : mode.toUpperCase()}</span>
        <span>Lives: {Math.max(0, lives)}</span>
      </div>
      <TouchControls controls={controls} />
    </div>
  )
}
