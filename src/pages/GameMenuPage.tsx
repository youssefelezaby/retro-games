import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'

import { CabinetDecor } from '../components/chrome/CabinetDecor'
import { gameMap } from '../data/games'
import { useWarpNavigate } from '../hooks/useWarpNavigate'
import { useArcadeStore } from '../state/ArcadeStore'
import type { GameId } from '../types/arcade'

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toLocaleDateString()
}

export function GameMenuPage() {
  const { id } = useParams()
  const gameId = id as GameId | undefined
  const game = gameId ? gameMap[gameId] : undefined

  const {
    state: { leaderboards },
    actions,
  } = useArcadeStore()

  const warpNavigate = useWarpNavigate()

  useEffect(() => {
    if (!gameId || !game) {
      return
    }

    actions.setActiveGame(gameId)
  }, [actions, game, gameId])

  if (!gameId || !game) {
    return <Navigate to="/hub" replace />
  }

  const highScore = leaderboards[game.id][0]

  return (
    <motion.main
      className="game-menu"
      style={{
        ['--game-bg' as string]: game.theme.bg,
        ['--game-bg-2' as string]: game.theme.bg2,
        ['--game-accent' as string]: game.theme.accent,
        ['--game-surface' as string]: game.theme.surface,
        ['--game-text' as string]: game.theme.text,
        ['--game-stripe' as string]: game.theme.stripe,
      }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <CabinetDecor accent={game.theme.accent} />
      <section className="game-menu__hero">
        <p className="game-menu__kicker">{game.difficulty} // {game.tagline}</p>
        <h1>{game.title}</h1>
        <p>{game.lore}</p>
        <div className="game-menu__actions">
          <button
            className="arcade-button"
            onClick={() => {
              warpNavigate(`/game/${game.id}/play`, undefined, game.id)
            }}
            type="button"
          >
            Start Game
          </button>
          <button
            className="arcade-button arcade-button--ghost"
            onClick={() => {
              warpNavigate('/hub')
            }}
            type="button"
          >
            Back To Hub
          </button>
        </div>
      </section>

      <section className="game-menu__info-grid">
        <article>
          <h2>Mission</h2>
          <p>{game.description}</p>
        </article>

        <article>
          <h2>Controls</h2>
          <ul>
            {game.controls.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article>
          <h2>High Score</h2>
          {!highScore ? (
            <p>No runs yet. Be the first to set a high score.</p>
          ) : (
            <ol className="leaderboard-list">
              <li key={highScore.timestamp}>
                <span>{highScore.name}</span>
                <strong>{highScore.score}</strong>
                <small>{formatTimestamp(highScore.timestamp)}</small>
              </li>
            </ol>
          )}
        </article>
      </section>
    </motion.main>
  )
}
