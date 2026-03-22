import type { GameDefinition, GameId, Leaderboards } from '../types/arcade'

export const games: GameDefinition[] = [
  {
    id: 'snake',
    title: 'Neon Viper',
    tagline: 'Synth jungle reflex run',
    description: 'Guide the chrome serpent through a laser grid and stack combos for speed.',
    lore: 'In the Jungle Sector, every fruit is encrypted energy. Eat fast, or get consumed by your own trail.',
    controls: ['Move: Arrow keys or WASD', 'Pause: Space', 'Restart: R'],
    difficulty: 'Arcade',
    theme: {
      bg: '#04100f',
      bg2: '#0d2720',
      accent: '#1bff98',
      accentSoft: 'rgba(27,255,152,0.18)',
      surface: 'rgba(4,22,18,0.72)',
      text: '#e3ffe8',
      glow: 'rgba(27,255,152,0.72)',
      stripe: '#13d97f',
    },
  },
  {
    id: 'pong',
    title: 'Stellar Rally',
    tagline: 'Retro court in zero gravity',
    description: 'Deflect plasma with impossible timing and outsmart a ruthless AI rival.',
    lore: 'Orbit Court-7 runs on pure velocity. First to seven points owns the galaxy broadcast rights.',
    controls: ['Move paddle: Arrow keys or W/S', 'Pause: Space', 'Restart: R'],
    difficulty: 'Rookie',
    theme: {
      bg: '#060a1f',
      bg2: '#121940',
      accent: '#5bc9ff',
      accentSoft: 'rgba(91,201,255,0.2)',
      surface: 'rgba(10,18,46,0.72)',
      text: '#e6f5ff',
      glow: 'rgba(91,201,255,0.76)',
      stripe: '#4aa8d2',
    },
  },
  {
    id: 'breakout',
    title: 'Prism Smash',
    tagline: 'Chrome paddle rebellion',
    description: 'Break through neon architecture and keep the photon ball in motion.',
    lore: 'The Prism District is locked behind reactive walls. Only precision angles can crack each layer.',
    controls: ['Move: Arrow keys or A/D', 'Pause: Space', 'Restart: R'],
    difficulty: 'Arcade',
    theme: {
      bg: '#16061e',
      bg2: '#38104b',
      accent: '#ff6de1',
      accentSoft: 'rgba(255,109,225,0.18)',
      surface: 'rgba(32,10,42,0.72)',
      text: '#ffe8fa',
      glow: 'rgba(255,109,225,0.75)',
      stripe: '#d748ba',
    },
  },
  {
    id: 'space-invaders',
    title: 'Nova Siege',
    tagline: 'Arcade defense protocol',
    description: 'Hold the line against descending fleets and survive wave pressure.',
    lore: 'After the moon-grid blackout, only cabinet pilots remained. Shoot first, reload faster.',
    controls: ['Move: Arrow keys or A/D', 'Shoot: Space', 'Restart: R'],
    difficulty: 'Brutal',
    theme: {
      bg: '#140400',
      bg2: '#2a1005',
      accent: '#ff8344',
      accentSoft: 'rgba(255,131,68,0.2)',
      surface: 'rgba(38,14,5,0.76)',
      text: '#fff0e5',
      glow: 'rgba(255,131,68,0.74)',
      stripe: '#df6a2f',
    },
  },
  {
    id: 'tetris',
    title: 'Grid Collapse',
    tagline: 'Soviet core in neon overdrive',
    description: 'Rotate falling relics, clear rows, and survive escalating tempo.',
    lore: 'The Grid Core never stops dropping fragments. Stack clean or be buried in static.',
    controls: ['Move: Arrow keys or A/D', 'Rotate: Up / W', 'Soft drop: Down / S', 'Pause: Space', 'Restart: R'],
    difficulty: 'Brutal',
    theme: {
      bg: '#090c1a',
      bg2: '#1b2042',
      accent: '#ffd64a',
      accentSoft: 'rgba(255,214,74,0.2)',
      surface: 'rgba(16,21,48,0.78)',
      text: '#fff6d6',
      glow: 'rgba(255,214,74,0.72)',
      stripe: '#e3bd3d',
    },
  },
]

export const gameMap = games.reduce(
  (acc, game) => {
    acc[game.id] = game
    return acc
  },
  {} as Record<GameId, GameDefinition>,
)

export function createEmptyLeaderboards(): Leaderboards {
  return {
    snake: [],
    pong: [],
    breakout: [],
    'space-invaders': [],
    tetris: [],
  }
}
