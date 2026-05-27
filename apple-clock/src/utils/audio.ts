let audioCtx: AudioContext | null = null
let masterGain: GainNode | null = null
let activeSources: AudioScheduledSourceNode[] = []
let cleanupTimers: ReturnType<typeof setTimeout>[] = []

function getCtx(): AudioContext | null {
  if (!audioCtx) {
    try { audioCtx = new AudioContext() } catch (_) { return null }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

function ensureMaster(): GainNode | null {
  const ctx = getCtx()
  if (!ctx) return null
  if (!masterGain) {
    masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.3, ctx.currentTime)
    masterGain.connect(ctx.destination)
  }
  return masterGain
}

export function stop() {
  for (const t of cleanupTimers) clearTimeout(t)
  cleanupTimers = []
  const ctx = getCtx()
  const now = ctx?.currentTime ?? 0
  for (const src of activeSources) {
    try { src.stop(now + 0.2) } catch (_) { /* */ }
  }
  activeSources = []
  if (masterGain && ctx) {
    masterGain.gain.linearRampToValueAtTime(0.001, now + 0.2)
  }
}

// ─── Noise generators ───────────────────────────────

function pinkNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const sr = ctx.sampleRate
  const len = sr * duration
  const buf = ctx.createBuffer(1, len, sr)
  const d = buf.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + w * 0.0555179
    b1 = 0.99332 * b1 + w * 0.0750759
    b2 = 0.96900 * b2 + w * 0.1538520
    b3 = 0.86650 * b3 + w * 0.3104856
    b4 = 0.55000 * b4 + w * 0.5329522
    b5 = -0.7616 * b5 - w * 0.0168980
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
    b6 = w * 0.115926
  }
  return buf
}

function brownNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const sr = ctx.sampleRate
  const len = sr * duration
  const buf = ctx.createBuffer(1, len, sr)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    d[i] = last * 3.5
  }
  return buf
}

function whiteNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const sr = ctx.sampleRate
  const len = sr * duration
  const buf = ctx.createBuffer(1, len, sr)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  return buf
}

function lp(ctx: AudioContext, freq: number, q = 0.7) {
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q
  return f
}

function hp(ctx: AudioContext, freq: number, q = 0.7) {
  const f = ctx.createBiquadFilter()
  f.type = 'highpass'; f.frequency.value = freq; f.Q.value = q
  return f
}

function bp(ctx: AudioContext, freq: number, q = 1.0) {
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q
  return f
}

function loopSrc(ctx: AudioContext, buf: AudioBuffer): AudioBufferSourceNode {
  const s = ctx.createBufferSource()
  s.buffer = buf; s.loop = true
  return s
}

// Apply a simple lowpass by averaging neighboring samples (cheap, no filter node needed)
function applyLowpass(buf: AudioBuffer, cutoffNorm: number): AudioBuffer {
  const d = buf.getChannelData(0)
  const len = d.length
  const alpha = Math.max(0, Math.min(1, cutoffNorm))
  let prev = 0
  for (let i = 0; i < len; i++) {
    prev = prev + alpha * (d[i] - prev)
    d[i] = prev
  }
  return buf
}

// ─── RAIN — layered: pink noise hiss + drops ────────

export function playRain(volume = 0.35) {
  stop()
  const ctx = getCtx()
  const master = ensureMaster()
  if (!ctx || !master) return
  const now = ctx.currentTime
  master.gain.linearRampToValueAtTime(volume, now + 1.0)

  const hBuf = pinkNoise(ctx, 8)
  const hSrc = loopSrc(ctx, hBuf)
  const hGain = ctx.createGain(); hGain.gain.value = 0.16
  hSrc.connect(hp(ctx, 900, 0.5)).connect(hGain).connect(master)
  hSrc.start(now); activeSources.push(hSrc)

  const mBuf = pinkNoise(ctx, 6)
  const mSrc = loopSrc(ctx, mBuf)
  const mGain = ctx.createGain(); mGain.gain.value = 0.10
  mSrc.connect(bp(ctx, 2800, 1.8)).connect(mGain).connect(master)
  mSrc.start(now); activeSources.push(mSrc)

  function drop() {
    if (!ctx || ctx.state === 'closed') return
    const dur = 0.02 + Math.random() * 0.05
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2) * 0.5
    }
    const src = ctx.createBufferSource(); src.buffer = buf
    const g = ctx.createGain(); g.gain.value = 0.06 + Math.random() * 0.10
    src.connect(bp(ctx, 3500 + Math.random() * 3500, 2.5)).connect(g).connect(master!)
    src.start(ctx.currentTime); activeSources.push(src)
    src.onended = () => { const i = activeSources.indexOf(src); if (i >= 0) activeSources.splice(i, 1) }
    const t = setTimeout(drop, 50 + Math.random() * 120)
    cleanupTimers.push(t)
  }
  drop()
}

// ─── OCEAN — pre-rendered wave scene with discrete events ──

export function playOcean(volume = 0.35) {
  stop()
  const ctx = getCtx()
  const master = ensureMaster()
  if (!ctx || !master) return
  const now = ctx.currentTime
  master.gain.linearRampToValueAtTime(volume, now + 1.0)

  const sr = ctx.sampleRate

  // Render a complete 45-second ocean scene with 4 distinct waves
  const totalDur = 45
  const totalLen = sr * totalDur
  const outBuf = ctx.createBuffer(1, totalLen, sr)
  const out = outBuf.getChannelData(0)

  // --- Wave event definition ---
  // Each wave: approach (slow build) → crash (fast burst) → recede (long decay) → pause
  interface WaveEvent { startSec: number; approachLen: number; crashLen: number; recedeLen: number; pauseLen: number; intensity: number }

  const waves: WaveEvent[] = [
    { startSec: 0.5, approachLen: 5.5, crashLen: 0.7, recedeLen: 3.5, pauseLen: 2.0, intensity: 0.9 },
    { startSec: 12.2, approachLen: 4.5, crashLen: 0.5, recedeLen: 3.0, pauseLen: 1.8, intensity: 0.7 },
    { startSec: 22.0, approachLen: 6.0, crashLen: 0.9, recedeLen: 4.0, pauseLen: 2.5, intensity: 1.0 },
    { startSec: 35.4, approachLen: 5.0, crashLen: 0.6, recedeLen: 3.2, pauseLen: 0.0, intensity: 0.8 },
  ]

  // Pre-generate noise buffers for reuse
  const noiseBrown = brownNoise(ctx, totalDur).getChannelData(0)
  const noisePink = pinkNoise(ctx, totalDur).getChannelData(0)
  const noiseWhite = whiteNoise(ctx, totalDur).getChannelData(0)

  // Fill the output buffer with a quiet ambient bed
  for (let i = 0; i < totalLen; i++) {
    out[i] = noiseBrown[i] * 0.04 // quiet background rumble
  }

  // Render each wave event
  for (const wave of waves) {
    const start = Math.floor(wave.startSec * sr)
    const approachEnd = start + Math.floor(wave.approachLen * sr)
    const crashEnd = approachEnd + Math.floor(wave.crashLen * sr)
    const recedeEnd = crashEnd + Math.floor(wave.recedeLen * sr)
    const I = wave.intensity

    // Phase 1: Approach — deep rumble, slowly building
    // Use brown noise with a gradually increasing envelope
    for (let i = start; i < approachEnd && i < totalLen; i++) {
      const t = (i - start) / (approachEnd - start) // 0→1
      // Slow start, accelerating toward crash
      const env = Math.pow(t, 2.5)
      // Mix brown (deep) with some pink (texture)
      const sample = noiseBrown[i] * 0.55 * env + noisePink[i] * 0.15 * env
      out[i] += sample * I
    }

    // Phase 2: Crash — sudden burst, broadband
    // White noise with very fast attack and exponential decay
    for (let i = approachEnd; i < crashEnd && i < totalLen; i++) {
      const t = (i - approachEnd) / (crashEnd - approachEnd) // 0→1
      // Fast attack (first 15%), then decay
      const attack = Math.min(1, t / 0.15)
      const decay = Math.exp(-t * 3.5)
      const env = attack * decay
      // Broadband: white noise for the "crash", pink for the "roar"
      const sample = noiseWhite[i] * 0.4 * env + noisePink[i] * 0.5 * env + noiseBrown[i] * 0.3 * env
      out[i] += sample * I
    }

    // Phase 3: Recede — water pulling back, more treble
    // Higher frequency content simulates water over pebbles/sand
    for (let i = crashEnd; i < recedeEnd && i < totalLen; i++) {
      const t = (i - crashEnd) / (recedeEnd - crashEnd) // 0→1
      const env = Math.exp(-t * 2.8)
      // More pink noise (shhh sound), less brown, slight white for sparkle
      const sample = noisePink[i] * 0.55 * env + noiseBrown[i] * 0.2 * env + noiseWhite[i] * 0.08 * env
      out[i] += sample * I

      // Pebble clicks during recede — random short impulses
      if (Math.random() < 0.003 && t < 0.6) {
        const clickLen = Math.floor(sr * (0.005 + Math.random() * 0.015))
        const clickStart = i
        for (let j = 0; j < clickLen && (clickStart + j) < totalLen; j++) {
          const ce = 1 - j / clickLen
          out[clickStart + j] += (Math.random() * 2 - 1) * ce * ce * 0.25 * I
        }
      }
    }
  }

  // Normalize to prevent clipping
  let peak = 0
  for (let i = 0; i < totalLen; i++) {
    if (Math.abs(out[i]) > peak) peak = Math.abs(out[i])
  }
  if (peak > 0.95) {
    const scale = 0.9 / peak
    for (let i = 0; i < totalLen; i++) out[i] *= scale
  }

  const src = loopSrc(ctx, outBuf)
  const gain = ctx.createGain(); gain.gain.value = 0.8
  // Gentle lowpass to soften the overall sound
  src.connect(lp(ctx, 5000, 0.8)).connect(gain).connect(master)
  src.start(now)
  activeSources.push(src)
}

// ─── WIND — filtered noise with sweeping howl + gusts ──

export function playWind(volume = 0.3) {
  stop()
  const ctx = getCtx()
  const master = ensureMaster()
  if (!ctx || !master) return
  const now = ctx.currentTime
  master.gain.linearRampToValueAtTime(volume, now + 1.0)

  const bBuf = brownNoise(ctx, 8)
  const bSrc = loopSrc(ctx, bBuf)
  const bGain = ctx.createGain(); bGain.gain.value = 0.4
  bSrc.connect(lp(ctx, 280, 0.5)).connect(bGain).connect(master)
  bSrc.start(now); activeSources.push(bSrc)

  const hBuf = pinkNoise(ctx, 10)
  const hSrc = loopSrc(ctx, hBuf)
  const hFilt = bp(ctx, 500, 3.5)
  const hGain = ctx.createGain(); hGain.gain.value = 0.22
  hSrc.connect(hFilt).connect(hGain).connect(master)
  hSrc.start(now); activeSources.push(hSrc)

  function sweepHowl() {
    if (!ctx || ctx.state === 'closed') return
    const t = ctx.currentTime
    hFilt.frequency.linearRampToValueAtTime(
      400 + Math.sin(t * 0.18) * 250 + Math.sin(t * 0.07) * 200 + Math.sin(t * 0.33) * 120,
      t + 0.5
    )
    const tid = setTimeout(sweepHowl, 400)
    cleanupTimers.push(tid)
  }
  sweepHowl()

  function gust() {
    if (!ctx || ctx.state === 'closed') return
    const dur = 1.2 + Math.random() * 3
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate)
    const d = buf.getChannelData(0)
    let brown = 0
    for (let i = 0; i < d.length; i++) {
      brown = (brown + 0.012 * (Math.random() * 2 - 1)) / 1.012
      d[i] = brown * Math.sin((i / d.length) * Math.PI) * 1.2
    }
    const src = ctx.createBufferSource(); src.buffer = buf
    const g = ctx.createGain(); g.gain.value = 0.08 + Math.random() * 0.14
    src.connect(bp(ctx, 500 + Math.random() * 900, 2.5)).connect(g).connect(master!)
    src.start(ctx.currentTime); activeSources.push(src)
    src.onended = () => { const i = activeSources.indexOf(src); if (i >= 0) activeSources.splice(i, 1) }
    const tid = setTimeout(gust, 2000 + Math.random() * 8000)
    cleanupTimers.push(tid)
  }
  gust()
}

// ─── Volume ──────────────────────────────────────────

export function setVolume(volume: number) {
  const v = Math.max(0, Math.min(1, volume))
  if (masterGain && audioCtx) {
    masterGain.gain.linearRampToValueAtTime(v, audioCtx.currentTime + 0.2)
  }
}
