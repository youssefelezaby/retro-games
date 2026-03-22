import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'

import { gameMap } from '../../data/games'
import { useArcadeStore } from '../../state/ArcadeStore'

export function WarpOverlay() {
  const {
    state: { transition },
    actions,
  } = useArcadeStore()

  const ringsRef = useRef<Array<HTMLDivElement | null>>([])

  const label = useMemo(() => {
    if (!transition.toGame) {
      return 'Warping Between Cabinets'
    }
    return `Warping To ${gameMap[transition.toGame].title}`
  }, [transition.toGame])

  useLayoutEffect(() => {
    if (!transition.isWarping) {
      return
    }

    const rings = ringsRef.current.filter(Boolean)
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

    tl.fromTo(
      rings,
      { scale: 0.12, opacity: 0.8 },
      { scale: 5.4, opacity: 0, stagger: 0.08, duration: 0.86 },
      0,
    )

    return () => {
      tl.kill()
    }
  }, [transition.isWarping])

  useEffect(() => {
    if (!transition.isWarping) {
      return
    }

    const timeout = window.setTimeout(() => {
      actions.endWarp()
    }, 1200)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [actions, transition.isWarping])

  return (
    <AnimatePresence>
      {transition.isWarping && (
        <motion.div
          className="warp-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <div className="warp-overlay__tunnel" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((ringIndex) => (
              <div
                className="warp-overlay__ring"
                key={ringIndex}
                ref={(node) => {
                  ringsRef.current[ringIndex] = node
                }}
              />
            ))}
          </div>
          <motion.p
            className="warp-overlay__label"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {label}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
