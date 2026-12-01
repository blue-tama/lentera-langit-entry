// audio.js — semua bunyi Lentera Langit disintesis dengan WebAudio.
// Tanpa file suara: petikan pentatonik, dentum, letupan, dan pad malam.
// AudioContext dibuat hanya setelah gestur pengguna (klik/tombol).

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.padStarted = false;
  }

  // Dipanggil dari gestur (klik / tombol) — satu-satunya tempat context dibuat.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.context.destination);
      this.startNightPad();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(
        this.muted ? 0 : 0.5,
        this.context.currentTime,
        0.02,
      );
    }
    return this.muted;
  }

  tone(freq, when, duration, type, volume, slideTo) {
    if (!this.context || !this.master) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  // Petikan saat mengumpulkan kunang-kunang; nadanya naik bersama combo.
  collect(comboStreak) {
    const step = Math.min(comboStreak, PENTATONIC.length - 1);
    this.tone(PENTATONIC[step], 0, 0.35, 'sine', 0.22);
    this.tone(PENTATONIC[step] * 2, 0, 0.22, 'triangle', 0.08);
  }

  collectGolden() {
    this.tone(1318.51, 0, 0.3, 'sine', 0.22);
    this.tone(1567.98, 0.07, 0.3, 'sine', 0.2);
    this.tone(2093.0, 0.14, 0.45, 'sine', 0.18);
  }

  // Dentum rendah saat lampion terkena bahaya.
  hit() {
    this.tone(160, 0, 0.35, 'sawtooth', 0.25, 55);
    this.tone(70, 0, 0.3, 'sine', 0.3, 40);
  }

  // Letupan kembang api: desis naik lalu dentum lembut.
  fireworkPop() {
    this.tone(900, 0, 0.18, 'triangle', 0.1, 2400);
    this.tone(180, 0.05, 0.3, 'sine', 0.16, 60);
  }

  // Tanduk wave baru: dua nada mayor yang hangat.
  waveHorn() {
    this.tone(392.0, 0, 0.5, 'triangle', 0.16);
    this.tone(587.33, 0.12, 0.6, 'triangle', 0.16);
  }

  // Jingle mulai: tiga petikan naik saat ronde baru dimulai.
  startJingle() {
    this.tone(523.25, 0, 0.25, 'triangle', 0.16);
    this.tone(659.25, 0.09, 0.25, 'triangle', 0.16);
    this.tone(783.99, 0.18, 0.4, 'triangle', 0.18);
  }

  // Pad malam: dua osilator pelan yang berdetak halus, sangat pelan.
  startNightPad() {
    if (!this.context || !this.master || this.padStarted) return;
    this.padStarted = true;
    const padGain = this.context.createGain();
    padGain.gain.value = 0.035;
    padGain.connect(this.master);
    for (const [freq, detune] of [
      [110, 0],
      [164.81, 4],
      [220, -3],
    ]) {
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(padGain);
      osc.start();
    }
  }
}
