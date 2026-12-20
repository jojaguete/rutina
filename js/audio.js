/**
 * Motor de audio procedimental con Web Audio API:
 * - Lluvia suave constante (ruido rosa, controlable con setRainLevel)
 * - Canción A (22:00 tranquila en el coche) y Drone B (23:30 / hospital: tensión y miedo)
 * - Ráfagas de estática intermitente (glitches)
 * - Efectos de notificación, apagón, portazo, trueno, bandeja, susurro y ECG
 */
class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.rainGain = null;
    this.musicGain = null;
    this.staticGain = null;
    this.humGain = null;
    this.started = false;

    this.musicTimer = null;
    this.glitchTimer = null;
    this.currentTrack = "A";
    this.noteIndex = 0;
  }

  init(volume = 0.65) {
    if (this.started) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = volume;
    this.master.connect(this.ctx.destination);

    // Canal independiente para la música / drone (con filtro tipo altavoz de coche)
    const radioFilter = this.ctx.createBiquadFilter();
    radioFilter.type = "bandpass";
    radioFilter.frequency.value = 1100;
    radioFilter.Q.value = 0.8;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(radioFilter).connect(this.master);

    this._startRain();
    this._createRadioStatic();
    this.startRadioTrack("A");

    this.started = true;
  }

  setVolume(val) {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
    }
  }

  _startRain() {
    // Generamos 3 segundos de RUIDO ROSA (mucho más grave y suave que el ruido blanco)
    const bufferSize = 3 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 1200;

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 180;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.22;

    noise.connect(highpass).connect(lowpass).connect(this.rainGain).connect(this.master);
    noise.start();
  }

  setRainLevel(level) {
    if (!this.rainGain || !this.ctx) return;
    this.rainGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.25);
  }

  _createRadioStatic() {
    const bufferSize = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2100;

    this.staticGain = this.ctx.createGain();
    this.staticGain.gain.value = 0;

    src.connect(bp).connect(this.staticGain).connect(this.master);
    src.start();
  }

  stopRadioTrack() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startRadioTrack(track) {
    if (!this.ctx) return;
    this.currentTrack = track;
    this.noteIndex = 0;
    this.stopRadioTrack();

    if (track === "A") {
      this.musicGain.gain.setTargetAtTime(0.16, this.ctx.currentTime, 0.25);
      const trackA = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 392.0, 349.23];
      const playNote = () => {
        if (!this.ctx || !this.musicGain || this.currentTrack !== "A") return;
        const now = this.ctx.currentTime;
        const freq = trackA[this.noteIndex % trackA.length];
        this.noteIndex++;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.28, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(g).connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.68);
      };
      playNote();
      this.musicTimer = setInterval(playNote, 680);
    } else {
      // Modo B: dark ambient irregular, sin bucle fijo de sintetizador
      this.musicGain.gain.setTargetAtTime(0.055, this.ctx.currentTime, 0.8);

      const playDrone = () => {
        if (!this.ctx || !this.musicGain || this.currentTrack !== "B") return;
        const now = this.ctx.currentTime;
        const base = 55 + (Math.random() - 0.5) * 2.5;
        const freqs = [base, base * 1.059, base * 1.498];

        freqs.forEach((f, i) => {
          const osc = this.ctx.createOscillator();
          const lp = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();

          osc.type = i === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(f, now);

          lp.type = "lowpass";
          lp.frequency.setValueAtTime(i === 0 ? 190 : 320, now);

          const peak = i === 0 ? 0.14 : 0.08;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(peak, now + 1.8);
          g.gain.exponentialRampToValueAtTime(0.001, now + 6.2);

          osc.connect(lp).connect(g).connect(this.musicGain);
          osc.start(now);
          osc.stop(now + 6.4);
        });

        const nextMs = 6500 + Math.random() * 5000;
        this.musicTimer = setTimeout(playDrone, nextMs);
      };

      playDrone();
    }
  }

  setStaticLevel(level) {
    if (!this.staticGain || !this.ctx) return;
    this.staticGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.staticGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.12);
  }

  startGlitchLoop(onGlitchChange) {
    this.stopGlitchLoop();

    const scheduleNext = () => {
      const waitMs = 1200 + Math.random() * 2400;
      this.glitchTimer = setTimeout(() => {
        if (!this.ctx || !this.musicGain) return;
        const burstMs = 250 + Math.random() * 550;
        const restoreGain = this.currentTrack === "A" ? 0.16 : 0.055;

        this.musicGain.gain.setTargetAtTime(0.012, this.ctx.currentTime, 0.04);
        this.setStaticLevel(0.16);
        if (onGlitchChange) onGlitchChange(true);

        this.glitchTimer = setTimeout(() => {
          if (!this.ctx || !this.musicGain) return;
          this.musicGain.gain.setTargetAtTime(restoreGain, this.ctx.currentTime, 0.12);
          this.setStaticLevel(0);
          if (onGlitchChange) onGlitchChange(false);
          scheduleNext();
        }, burstMs);
      }, waitMs);
    };

    scheduleNext();
  }

  stopGlitchLoop() {
    if (this.glitchTimer) {
      clearTimeout(this.glitchTimer);
      this.glitchTimer = null;
    }
    if (this.ctx && this.musicGain) {
      const restoreGain = this.currentTrack === "A" ? 0.16 : 0.055;
      this.musicGain.gain.setTargetAtTime(restoreGain, this.ctx.currentTime, 0.08);
    }
    this.setStaticLevel(0);
  }

  playNotification() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playDoorSlam() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.18);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playBlackout() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.35);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  playThunder() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 3.8 + Math.random() * 1.4;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);

    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;

      const crack = t < 0.09 ? Math.exp(-t * 48) * 1.4 : 0;
      const rumbleEnv =
        Math.pow(Math.max(0, 1 - t / duration), 1.7) *
        (0.55 + 0.45 * Math.sin(t * 3.1) * Math.cos(t * 1.3));

      data[i] = lastOut * 3.8 * rumbleEnv + white * crack * 0.45;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(950, now);
    lowpass.frequency.exponentialRampToValueAtTime(140, now + 1.1);
    lowpass.frequency.exponentialRampToValueAtTime(75, now + duration);

    const shaper = this.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 1.4);
    }
    shaper.curve = curve;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(lowpass).connect(shaper).connect(gain).connect(this.master);
    noise.start(now);

    const echoDelay = 0.45 + Math.random() * 0.35;
    const echoSrc = this.ctx.createBufferSource();
    echoSrc.buffer = buffer;

    const echoFilter = this.ctx.createBiquadFilter();
    echoFilter.type = "lowpass";
    echoFilter.frequency.value = 260;

    const echoGain = this.ctx.createGain();
    echoGain.gain.setValueAtTime(0.001, now + echoDelay);
    echoGain.gain.linearRampToValueAtTime(0.22, now + echoDelay + 0.15);
    echoGain.gain.exponentialRampToValueAtTime(0.001, now + echoDelay + duration * 0.85);

    echoSrc.connect(echoFilter).connect(echoGain).connect(this.master);
    echoSrc.start(now + echoDelay);
  }

  playTrayDrop() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800;
    bp.Q.value = 2.5;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.65, now);
    noise.connect(bp).connect(ng).connect(this.master);
    noise.start(now);

    [0, 0.14, 0.24].forEach((delay, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(idx === 0 ? 520 : 680 - idx * 90, now + delay);
      osc.frequency.exponentialRampToValueAtTime(220, now + delay + 0.12);
      g.gain.setValueAtTime(0.32 / (idx + 1), now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);
      osc.connect(g).connect(this.master);
      osc.start(now + delay);
      osc.stop(now + delay + 0.16);
    });
  }

  playWhisper() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = 1.6;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.linearRampToValueAtTime(1650, now + 0.6);
    bp.frequency.linearRampToValueAtTime(850, now + dur);
    bp.Q.value = 3.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp).connect(gain).connect(this.master);
    src.start(now);
  }

  playECGFlatline() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const times = [0, 0.45, 0.82, 1.12];
    times.forEach((delay) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(980, now + delay);
      g.gain.setValueAtTime(0.18, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.14);
      osc.connect(g).connect(this.master);
      osc.start(now + delay);
      osc.stop(now + delay + 0.16);
    });
    const flat = this.ctx.createOscillator();
    const fg = this.ctx.createGain();
    flat.type = "sine";
    flat.frequency.setValueAtTime(980, now + 1.4);
    fg.gain.setValueAtTime(0.14, now + 1.4);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
    flat.connect(fg).connect(this.master);
    flat.start(now + 1.4);
    flat.stop(now + 3.5);
  }

  _startHospitalHum() {
    if (!this.ctx || this.humGain) return;
    const now = this.ctx.currentTime;

    const hum = this.ctx.createOscillator();
    hum.type = "sawtooth";
    hum.frequency.setValueAtTime(55, now);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 145;

    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 4.5;
    lfo.connect(lfoGain).connect(hum.frequency);

    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0.0;

    hum.connect(lp).connect(this.humGain).connect(this.master);
    hum.start(now);
    lfo.start(now);
  }

  setHospitalAmbience(level = 0.08) {
    if (!this.ctx) return;
    this._startHospitalHum();
    this.humGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.6);
  }
}

export const audio = new HorrorAudio();