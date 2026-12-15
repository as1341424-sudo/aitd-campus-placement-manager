// Web Audio API Sound Utility for tactile UI sound effects
let audioCtx = null
let isMuted = false
let lastBeepTime = 0

// Initialize or resume the Web Audio Context
export function initAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null

    if (!audioCtx) {
      audioCtx = new AudioContextClass()
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    return audioCtx
  } catch (err) {
    console.debug('AudioContext initialization deferred:', err)
    return null
  }
}

// Crisp, high-tech, futuristic icon hover beep sound
export function playIconBeep(pitch = 920, type = 'sine') {
  if (isMuted) return

  // Prevent overlapping flurry if mouse sweeps quickly over internal svg nodes
  const now = performance.now()
  if (now - lastBeepTime < 45) return
  lastBeepTime = now

  try {
    const ctx = initAudio()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    const startTime = ctx.currentTime
    const duration = 0.065 // 65ms quick snappy tech blip

    osc.type = type
    // Micro pitch-envelope: starting at 920Hz and dropping to 720Hz for a crisp cyber click/beep
    osc.frequency.setValueAtTime(pitch, startTime)
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.78, startTime + duration)

    // Snappy envelope: fast attack, quick decay
    gain.gain.setValueAtTime(0.001, startTime)
    gain.gain.linearRampToValueAtTime(0.065, startTime + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(startTime)
    osc.stop(startTime + duration)
  } catch (err) {
    // Gracefully handle browser autoplay policies
  }
}

// Play successful login sound
export function playSuccessChime() {
  if (isMuted) return
  try {
    const ctx = initAudio()
    if (!ctx) return

    const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const start = ctx.currentTime + idx * 0.08
      const duration = 0.18

      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, start)

      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.07, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(start)
      osc.stop(start + duration)
    })
  } catch (err) {}
}

export function toggleMute() {
  isMuted = !isMuted
  return isMuted
}

export function getMuteState() {
  return isMuted
}

// Attach automatic hover beep to any icon on the page
export function registerGlobalIconSound() {
  if (typeof window === 'undefined') return () => {}

  // Unlock audio on first user gesture
  const unlockEvents = ['pointerdown', 'keydown', 'touchstart']
  const handleUnlock = () => {
    initAudio()
    unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlock))
  }
  unlockEvents.forEach((ev) => window.addEventListener(ev, handleUnlock, { passive: true }))

  let lastHoveredIcon = null

  const handlePointerOver = (e) => {
    // Find closest icon or logo element
    const iconTarget = e.target.closest('svg, .lucide, [data-icon], .shady-icon, img[data-icon]')
    if (iconTarget && iconTarget !== lastHoveredIcon) {
      lastHoveredIcon = iconTarget
      playIconBeep(940, 'sine')
    } else if (!iconTarget) {
      lastHoveredIcon = null
    }
  }

  document.addEventListener('mouseover', handlePointerOver, { passive: true })

  return () => {
    document.removeEventListener('mouseover', handlePointerOver)
    unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlock))
  }
}
