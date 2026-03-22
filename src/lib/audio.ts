import type { GameId } from '../types/arcade'

type WaveType = OscillatorType

export type GameAudioEvent = 'action' | 'hit' | 'clear'

interface ToneSpec {
  frequency: number
  duration?: number
  type?: WaveType
  volume?: number
  when?: number
}

const gameEventTones: Record<GameId, Record<GameAudioEvent, ToneSpec[]>> = {
  snake: {
    action: [
      { frequency: 540, duration: 0.05, type: 'square', volume: 0.04 },
      { frequency: 760, duration: 0.08, type: 'triangle', volume: 0.035, when: 0.03 },
    ],
    hit: [{ frequency: 160, duration: 0.08, type: 'sawtooth', volume: 0.045 }],
    clear: [
      { frequency: 420, duration: 0.06, type: 'square', volume: 0.035 },
      { frequency: 560, duration: 0.07, type: 'square', volume: 0.035, when: 0.035 },
      { frequency: 720, duration: 0.09, type: 'triangle', volume: 0.032, when: 0.07 },
    ],
  },
  pong: {
    action: [
      { frequency: 480, duration: 0.05, type: 'square', volume: 0.034 },
      { frequency: 620, duration: 0.04, type: 'square', volume: 0.03, when: 0.025 },
    ],
    hit: [{ frequency: 210, duration: 0.055, type: 'sawtooth', volume: 0.038 }],
    clear: [
      { frequency: 460, duration: 0.055, type: 'triangle', volume: 0.034 },
      { frequency: 640, duration: 0.065, type: 'triangle', volume: 0.034, when: 0.04 },
      { frequency: 840, duration: 0.085, type: 'triangle', volume: 0.03, when: 0.08 },
    ],
  },
  breakout: {
    action: [
      { frequency: 700, duration: 0.045, type: 'square', volume: 0.036 },
      { frequency: 930, duration: 0.05, type: 'square', volume: 0.03, when: 0.02 },
    ],
    hit: [{ frequency: 230, duration: 0.06, type: 'sawtooth', volume: 0.04 }],
    clear: [
      { frequency: 500, duration: 0.055, type: 'triangle', volume: 0.035 },
      { frequency: 680, duration: 0.07, type: 'triangle', volume: 0.034, when: 0.035 },
      { frequency: 930, duration: 0.09, type: 'triangle', volume: 0.03, when: 0.075 },
    ],
  },
  'space-invaders': {
    action: [
      { frequency: 310, duration: 0.045, type: 'square', volume: 0.038 },
      { frequency: 460, duration: 0.05, type: 'square', volume: 0.03, when: 0.02 },
    ],
    hit: [
      { frequency: 170, duration: 0.06, type: 'sawtooth', volume: 0.045 },
      { frequency: 130, duration: 0.08, type: 'sawtooth', volume: 0.04, when: 0.035 },
    ],
    clear: [
      { frequency: 350, duration: 0.055, type: 'triangle', volume: 0.035 },
      { frequency: 470, duration: 0.07, type: 'triangle', volume: 0.034, when: 0.035 },
      { frequency: 640, duration: 0.09, type: 'triangle', volume: 0.03, when: 0.08 },
    ],
  },
  tetris: {
    action: [
      { frequency: 390, duration: 0.05, type: 'triangle', volume: 0.033 },
      { frequency: 520, duration: 0.055, type: 'triangle', volume: 0.033, when: 0.03 },
    ],
    hit: [{ frequency: 180, duration: 0.06, type: 'sawtooth', volume: 0.04 }],
    clear: [
      { frequency: 410, duration: 0.055, type: 'square', volume: 0.034 },
      { frequency: 580, duration: 0.07, type: 'square', volume: 0.034, when: 0.035 },
      { frequency: 760, duration: 0.09, type: 'square', volume: 0.03, when: 0.075 },
    ],
  },
}

class ArcadeAudio {
  private context: AudioContext | null = null
  private enabled = false

  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  private ensureContext() {
    if (typeof window === 'undefined') {
      return null
    }

    if (!this.context) {
      this.context = new window.AudioContext()
    }

    if (this.context.state === 'suspended') {
      void this.context.resume()
    }

    return this.context
  }

  private tone(
    frequency: number,
    duration = 0.1,
    type: WaveType = 'square',
    volume = 0.04,
    when = 0,
  ) {
    if (!this.enabled) {
      return
    }

    const ctx = this.ensureContext()
    if (!ctx) {
      return
    }

    const now = ctx.currentTime + when
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.value = frequency

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  playGameEvent(gameId: GameId, event: GameAudioEvent) {
    const tones = gameEventTones[gameId][event]
    tones.forEach((tone) => {
      this.tone(tone.frequency, tone.duration, tone.type, tone.volume, tone.when)
    })
  }

  playGameOver() {
    this.tone(220, 0.1, 'sawtooth', 0.05)
    this.tone(160, 0.13, 'sawtooth', 0.05, 0.085)
  }
}

export const arcadeAudio = new ArcadeAudio()
