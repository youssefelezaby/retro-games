import { motion } from 'framer-motion'

import { games } from '../data/games'
import { useWarpNavigate } from '../hooks/useWarpNavigate'

export function HubPage() {
  const warpNavigate = useWarpNavigate()

  return (
    <motion.main
      className="hub-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <section className="hub-header">
        <p className="hub-header__kicker">ARCADE JUNCTION</p>
        <h1>Pick A Cabinet. Enter A Universe.</h1>
        <p>
          Every lane has a distinct visual world, gameplay loop, and leaderboard. Start in menu mode or jump
          straight into action.
        </p>
      </section>

      <section className="hub-grid">
        {games.map((game, index) => (
          <motion.article
            className="hub-machine"
            key={game.id}
            style={{
              ['--machine-accent' as string]: game.theme.accent,
              ['--machine-surface' as string]: game.theme.surface,
              ['--machine-glow' as string]: game.theme.glow,
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: index * 0.06, duration: 0.45, ease: 'easeOut' }}
          >
            <div className="hub-machine__cabinet" aria-hidden>
              <div className="hub-machine__bezel" />
              <div className="hub-machine__screen" />
              <div className="hub-machine__panel" />
            </div>
            <div className="hub-machine__content">
              <h2>{game.title}</h2>
              <p className="hub-machine__tagline">{game.tagline}</p>
              <p>{game.lore}</p>
              <div className="hub-machine__actions">
                <button
                  className="arcade-button"
                  onClick={() => {
                    warpNavigate(`/game/${game.id}/menu`, undefined, game.id)
                  }}
                  type="button"
                >
                  Open Menu
                </button>
                <button
                  className="arcade-button arcade-button--ghost"
                  onClick={() => {
                    warpNavigate(`/game/${game.id}/play`, undefined, game.id)
                  }}
                  type="button"
                >
                  Play Now
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </section>
    </motion.main>
  )
}
