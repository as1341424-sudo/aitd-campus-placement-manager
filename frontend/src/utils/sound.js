import clickSoundUrl from "../assets/mixkit-fast-double-click-on-mouse-275.wav";
// Web Audio API Sound Utility for tactile UI sound effects
let audioCtx = null;
let isMuted = false;
let lastBeepTime = 0;

// Initialize or resume the Web Audio Context
export function initAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  } catch (err) {
    console.debug("AudioContext initialization deferred:", err);
    return null;
  }
}

export function playIconBeep() {
  const now = performance.now();
  if (isMuted || now - lastBeepTime < 100) return;
  lastBeepTime = now;
  const sound = new Audio(clickSoundUrl);
  sound.volume = 0.4;
  sound.play().catch(() => {});
}
// Play successful login sound
export function playSuccessChime() {
  if (isMuted) return;
  try {
    const ctx = initAudio();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.08;
      const duration = 0.18;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.07, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration);
    });
  } catch (err) {}
}

export function toggleMute() {
  isMuted = !isMuted;
  return isMuted;
}

export function getMuteState() {
  return isMuted;
}

// Play the click sound on interactive controls across the page
export function registerGlobalIconSound() {
  if (typeof window === "undefined") return () => {};

  // Unlock audio on first user gesture
  const unlockEvents = ["pointerdown", "keydown", "touchstart"];
  const handleUnlock = () => {
    initAudio();
    unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlock));
  };
  unlockEvents.forEach((ev) =>
    window.addEventListener(ev, handleUnlock, { passive: true }),
  );

  const handleClick = (event) => {
    if (
      event.target instanceof Element &&
      event.target.closest(
        'button, a, [role="button"], [role="tab"], input, select',
      )
    )
      playIconBeep();
  };
  document.addEventListener("click", handleClick, true);
  return () => {
    document.removeEventListener("click", handleClick, true);
    unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlock));
  };
}
