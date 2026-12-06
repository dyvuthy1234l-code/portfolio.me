/**
 * HOLLYWOOD HEAVY MECH & ORBITAL SCI-FI AUDIO ENGINE v2.0
 * Procedural Web Audio API synthesizer with Master DynamicsCompressor, FM Steel Clang,
 * WaveShaper metallic saturation, 28Hz cinema sub-drop, Doppler jet flyby, pressurized
 * hydraulic steam hiss, twin titanium bolt ratchets, and JARVIS target-lock chirps.
 * Zero external audio files. Zero network latency.
 */

class SciFiSoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.shaperCurve = null;
    this.noiseBuffer = null;
    this.enabled = true;
    this.unlocked = false;
    this.listeners = new Set();
    this.lastSlamAt = 0;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  getState() {
    return {
      enabled: this.enabled,
      unlocked: this.unlocked && this.ctx?.state === 'running',
    };
  }

  setEnabled(next) {
    this.enabled = Boolean(next);
    if (this.enabled) {
      this.unlock();
    }
    this.notify();
  }

  toggle() {
    this.setEnabled(!this.enabled);
    if (this.enabled) {
      this.playTargetLock(1);
    }
    return this.enabled;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      // Master cinema dynamics compressor for punchy, loud, distortion-free mech impacts
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 8;
      comp.attack.value = 0.003;
      comp.release.value = 0.14;

      const outGain = this.ctx.createGain();
      outGain.gain.value = 0.82;
      comp.connect(outGain);
      outGain.connect(this.ctx.destination);
      this.master = comp;

      this.buildNoiseBuffer();
      this.buildShaperCurve();
    }
    return this.ctx;
  }

  buildNoiseBuffer() {
    if (!this.ctx || this.noiseBuffer) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.65);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  buildShaperCurve() {
    const n = 512;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + 18) * x * 20 * (Math.PI / 180)) / (Math.PI + 18 * Math.abs(x));
    }
    this.shaperCurve = curve;
  }

  async unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.unlocked = ctx.state === 'running';
      this.notify();
      return this.unlocked;
    } catch {
      return false;
    }
  }

  canPlay() {
    if (!this.enabled) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running' && !this.unlocked) {
            this.unlocked = true;
            this.notify();
          }
        })
        .catch(() => {});
      return false;
    }
    if (!this.unlocked && ctx.state === 'running') {
      this.unlocked = true;
      this.notify();
    }
    return ctx.state === 'running';
  }

  /**
   * JARVIS Targeting Reticle Lock-On Sonar Chirp
   */
  playTargetLock(pitchStep = 0) {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f = 1480 + (pitchStep % 4) * 180;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.setValueAtTime(f * 1.42, now + 0.024);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /**
   * High-Velocity Orbital Drop Doppler Jet Whoosh (`VROOOOSH!`)
   */
  playOrbitalDropWhoosh(variant = 0) {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Doppler resonant noise sweep (4200Hz -> 240Hz approaching jet!)
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 2.6;
      filter.frequency.setValueAtTime(3800 + variant * 320, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.24);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.22, now + 0.05);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.master);
      src.start(now);
      src.stop(now + 0.28);
    }

    // 2. Mechanical turbine servo whine
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.22);

    const startHz = 280 + (variant % 3) * 45;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(startHz * 2.1, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.24);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.09, now + 0.03);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /**
   * BRUTAL TRANSFORMERS / IRON MAN HEAVY TITANIUM SLAM (`KRA-BOOM-CHK-CHK!`)
   * 4-layer synthesis: Cinema 28Hz Sub-Drop + FM Overdriven Steel Anvil Clang +
   * Pressurized Hydraulic Steam Hiss + Twin Steel Locking Bolt Ratchets.
   */
  playHeavyMechSlam(index = 0, heavy = false) {
    if (!this.canPlay()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSlamAt < 34) return;
    this.lastSlamAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // LAYER 1: Deep Cinema Sub-Bass Boom (chest-thumping armor impact!)
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(heavy ? 155 : 135, now);
    sub.frequency.exponentialRampToValueAtTime(heavy ? 28 : 40, now + (heavy ? 0.22 : 0.13));

    subGain.gain.setValueAtTime(heavy ? 0.65 : 0.36, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.25 : 0.15));

    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(now);
    sub.stop(now + (heavy ? 0.26 : 0.16));

    // LAYER 2: Overdriven FM Metallic Steel Clang (real heavy metal impact!)
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    const metalFilter = ctx.createBiquadFilter();
    const metalGain = ctx.createGain();

    const baseClang = (heavy ? 210 : 320) + (index % 4) * 38;
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(baseClang, now);
    carrier.frequency.exponentialRampToValueAtTime(baseClang * 0.58, now + 0.14);

    mod.type = 'square';
    mod.frequency.setValueAtTime(baseClang * 2.73, now); // Inharmonic metallic ratio!
    modGain.gain.setValueAtTime(heavy ? 540 : 320, now);
    modGain.gain.exponentialRampToValueAtTime(20, now + 0.12);

    shaper.curve = this.shaperCurve;
    metalFilter.type = 'bandpass';
    metalFilter.frequency.value = heavy ? 1180 : 1650;
    metalFilter.Q.value = 1.6;

    metalGain.gain.setValueAtTime(heavy ? 0.28 : 0.16, now);
    metalGain.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.19 : 0.11));

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(shaper);
    shaper.connect(metalFilter);
    metalFilter.connect(metalGain);
    metalGain.connect(this.master);

    mod.start(now);
    carrier.start(now);
    mod.stop(now + 0.2);
    carrier.stop(now + 0.2);

    // LAYER 3: Pressurized Hydraulic Air-Brake Steam Burst (`PSSHH!`)
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(heavy ? 1800 : 2600, now);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(heavy ? 0.24 : 0.12, now);
      hGain.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.14 : 0.08));

      src.connect(hp);
      hp.connect(hGain);
      hGain.connect(this.master);
      src.start(now);
      src.stop(now + 0.15);
    }

    // LAYER 4: Twin Steel Locking Bolt-Pins (`CHK-CHK!`)
    [0.036, 0.078].forEach((offset, step) => {
      const pin = ctx.createOscillator();
      const pinGain = ctx.createGain();
      pin.type = 'sawtooth';
      const pf = (step === 0 ? 1850 : 2680) + (index % 3) * 140;
      pin.frequency.setValueAtTime(pf, now + offset);
      pin.frequency.exponentialRampToValueAtTime(pf * 0.65, now + offset + 0.028);

      pinGain.gain.setValueAtTime(heavy ? 0.11 : 0.065, now + offset);
      pinGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.034);

      pin.connect(pinGain);
      pinGain.connect(this.master);
      pin.start(now + offset);
      pin.stop(now + offset + 0.04);
    });
  }

  /**
   * IMAX Sci-Fi Reactor Online Power-Up Finale Chord
   */
  playReactorPowerUp() {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Rising low turbine hum + shimmering sci-fi power chord (D4 - A4 - E5 - F#5)
    const freqs = [146.83, 293.66, 440.0, 659.25, 739.99];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'sine';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(i === 0 ? 420 : 2800, now);

      const t0 = now + i * 0.038;
      osc.frequency.setValueAtTime(f * 0.96, t0);
      osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.12);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.11 : 0.075, t0 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.62);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.65);
    });
  }

  /**
   * Deep Hyper-Space Warp Engine Roar for `Warp` / `Next Planet`
   */
  playWarpJump() {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.26);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.64);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(3400, now + 0.24);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.64);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.66);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.68);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.6;
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(4200, now + 0.25);
      bp.frequency.exponentialRampToValueAtTime(300, now + 0.56);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.18, now + 0.1);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.master);
      src.start(now);
      src.stop(now + 0.58);
    }
  }

  /**
   * Deep Cyber-Organic Heartbeat (`LUB-DUB`) synced to the 3D Bio-Steel Heart (`72 / 108 BPM`).
   * Subtle organic dual sub-thump + faint cybernetic valve pulse; never intrusive!
   */
  playCyberHeartbeat(boosted = false) {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // LUB (Primary ventricular contraction)
    const lub = ctx.createOscillator();
    const lubGain = ctx.createGain();
    lub.type = 'sine';
    lub.frequency.setValueAtTime(boosted ? 86 : 74, now);
    lub.frequency.exponentialRampToValueAtTime(34, now + 0.11);
    lubGain.gain.setValueAtTime(0.0001, now);
    lubGain.gain.linearRampToValueAtTime(boosted ? 0.24 : 0.13, now + 0.014);
    lubGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    lub.connect(lubGain);
    lubGain.connect(this.master);
    lub.start(now);
    lub.stop(now + 0.14);

    // DUB (Secondary aortic valve snap + subtle cyber shimmer, +175ms)
    const dubAt = now + (boosted ? 0.145 : 0.185);
    const dub = ctx.createOscillator();
    const dubGain = ctx.createGain();
    dub.type = 'sine';
    dub.frequency.setValueAtTime(boosted ? 70 : 60, dubAt);
    dub.frequency.exponentialRampToValueAtTime(30, dubAt + 0.095);
    dubGain.gain.setValueAtTime(0.0001, dubAt);
    dubGain.gain.linearRampToValueAtTime(boosted ? 0.18 : 0.095, dubAt + 0.012);
    dubGain.gain.exponentialRampToValueAtTime(0.0001, dubAt + 0.11);
    dub.connect(dubGain);
    dubGain.connect(this.master);
    dub.start(dubAt);
    dub.stop(dubAt + 0.12);

    // Subtle mechanical steel valve tick on overdrive hover/drag
    if (boosted) {
      const tick = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tick.type = 'triangle';
      tick.frequency.setValueAtTime(1180, dubAt);
      tick.frequency.exponentialRampToValueAtTime(640, dubAt + 0.032);
      tickGain.gain.setValueAtTime(0.045, dubAt);
      tickGain.gain.exponentialRampToValueAtTime(0.0001, dubAt + 0.036);
      tick.connect(tickGain);
      tickGain.connect(this.master);
      tick.start(dubAt);
      tick.stop(dubAt + 0.04);
    }
  }

  playUiClick(bright = false) {
    if (!this.canPlay()) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(bright ? 1560 : 1040, now);
    osc.frequency.exponentialRampToValueAtTime(bright ? 2280 : 640, now + 0.032);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /**
   * High-voltage cybernetic capacitor discharge when clicking anywhere to fire
   * an 8-way 45-degree Silicon PCB EMP shockwave.
   */
  playChipClickZap() {
    if (!this.canPlay()) return;
    const nowMs = performance.now();
    if (nowMs - (this.lastZapAt || 0) < 90) return;
    this.lastZapAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Fast high-voltage chirp
    const chirp = ctx.createOscillator();
    const chirpGain = ctx.createGain();
    chirp.type = 'sawtooth';
    chirp.frequency.setValueAtTime(2400, now);
    chirp.frequency.exponentialRampToValueAtTime(280, now + 0.09);
    chirpGain.gain.setValueAtTime(0.075, now);
    chirpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    chirp.connect(chirpGain);
    chirpGain.connect(this.master);
    chirp.start(now);
    chirp.stop(now + 0.11);

    // Tight electronic sub-pulse
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.085);
    subGain.gain.setValueAtTime(0.14, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.1);
  }

  /**
   * Crisp silicon micro-relay tick during cyberpunk hex heading decryption.
   */
  playCyberDecodeTick(step = 0) {
    if (!this.canPlay()) return;
    const nowMs = performance.now();
    if (nowMs - (this.lastDecodeTickAt || 0) < 42) return;
    this.lastDecodeTickAt = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1320 + (step % 6) * 190, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.022);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.03);
  }
}

export const sciFiSound = new SciFiSoundEngine();
