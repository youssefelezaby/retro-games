import { motion } from 'framer-motion'
import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'

import { HeroHallScene } from '../components/home/HeroHallScene'
import { games } from '../data/games'
import { useArcadeStore } from '../state/ArcadeStore'
import { useWarpNavigate } from '../hooks/useWarpNavigate'

export function HomePage() {
  const rootRef = useRef<HTMLElement>(null)
  const warpNavigate = useWarpNavigate()
  const {
    state: { settings },
  } = useArcadeStore()

  useLayoutEffect(() => {
    if (!rootRef.current) {
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-copy > *',
        { opacity: 0, y: 42 },
        { opacity: 1, y: 0, duration: 0.95, stagger: 0.1, ease: 'power3.out' },
      )

      if (!settings.reducedMotion) {
        gsap.to('.marquee__track', {
          xPercent: -50,
          duration: 18,
          repeat: -1,
          ease: 'none',
        })

        gsap.to('.hero-gridline', {
          backgroundPositionX: '180px',
          duration: 8,
          repeat: -1,
          ease: 'none',
        })
      }
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [settings.reducedMotion])

  return (
    <motion.main
      className="home-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      ref={rootRef}
    >
      <section className="hero-section">
        <div className="hero-gridline" aria-hidden />
        <div className="hero-canvas-wrap" aria-hidden>
          <HeroHallScene />
        </div>
        <div className="hero-copy">
          <p className="hero-kicker">RETROVERSE // ARCADE MULTIVERSE</p>
          <h1>Five Cabinet Worlds. One Neon Timeline.</h1>
          <p>
            Jump from synth jungles to asteroid sieges through a cinematic tunnel of arcade machines.
            Every universe has its own menu, atmosphere, controls, and score chase.
          </p>
          <div className="hero-actions">
            <button
              className="arcade-button"
              onClick={() => {
                warpNavigate('/hub')
              }}
              type="button"
            >
              Enter The Hub
            </button>
            <button
              className="arcade-button arcade-button--ghost"
              onClick={() => {
                warpNavigate('/game/snake/menu', undefined, 'snake')
              }}
              type="button"
            >
              Quick Start: Snake
            </button>
          </div>
        </div>
      </section>

      <section className="marquee" aria-label="Arcade marquee">
        <div className="marquee__track">
          {Array.from({ length: 2 }).map((_, pass) => (
            <div className="marquee__segment" key={pass}>
              {games.map((game) => (
                <span key={`${pass}-${game.id}`}>{game.title}</span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="worlds-section">
        {games.map((game, index) => (
          <motion.article
            className="world-strip"
            key={game.id}
            style={{
              ['--strip-accent' as string]: game.theme.accent,
              ['--strip-bg' as string]: game.theme.bg,
              ['--strip-bg-2' as string]: game.theme.bg2,
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: index * 0.06 }}
          >
            <div className="world-strip__cabinet" aria-hidden>
              <div className="world-strip__screen" />
            </div>
            <div className="world-strip__copy">
              <h2>{game.title}</h2>
              <p className="world-strip__tagline">{game.tagline}</p>
              <p>{game.description}</p>
            </div>
            <button
              className="arcade-button"
              onClick={() => {
                warpNavigate(`/game/${game.id}/menu`, undefined, game.id)
              }}
              type="button"
            >
              Enter {game.title}
            </button>
          </motion.article>
        ))}
      </section>

      <section className="final-cta">
        <h2>Cabinets Hot. Scores Empty. Your Move.</h2>
        <p>Choose your timeline, activate sound, and chase the highest score in each universe.</p>
        <button
          className="arcade-button"
          onClick={() => {
            warpNavigate('/hub')
          }}
          type="button"
        >
          Launch Arcade Session
        </button>
      </section>
    </motion.main>
  )
}
