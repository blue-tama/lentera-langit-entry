// score.js — skor, combo, dan bonus wave Lentera Langit.
// Aturan bayar-risiko: combo berurutan menaikkan pengali; emas bernilai
// besar; terkena bahaya mereset combo.

import { CONFIG } from './config.js';

export class ScoreKeeper {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.comboStreak = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
    this.multiplier = 1;
    this.firefliesCollected = 0;
    this.goldenCollected = 0;
  }

  multiplierFor(streak) {
    return Math.min(
      1 + Math.floor(streak / CONFIG.comboStep),
      CONFIG.comboMaxMultiplier,
    );
  }

  // Dipanggil tiap frame; combo padam kalau terlalu lama tanpa tangkapan.
  update(dt) {
    if (this.comboStreak > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboStreak = 0;
        this.multiplier = 1;
      }
    }
  }

  collectFirefly(golden) {
    this.comboStreak += 1;
    this.comboTimer = CONFIG.comboWindowSeconds;
    if (this.comboStreak > this.bestCombo) this.bestCombo = this.comboStreak;
    this.multiplier = this.multiplierFor(this.comboStreak);
    const base = golden ? CONFIG.goldenScore : CONFIG.fireflyScore;
    const gained = base * this.multiplier;
    this.score += gained;
    this.firefliesCollected += 1;
    if (golden) this.goldenCollected += 1;
    return gained;
  }

  waveBonus(wave) {
    const bonus = CONFIG.waveBonusPerWave * wave;
    this.score += bonus;
    return bonus;
  }

  // Terkena bahaya: combo hangus, tapi skor yang sudah didapat tetap.
  breakCombo() {
    this.comboStreak = 0;
    this.comboTimer = 0;
    this.multiplier = 1;
  }

  // Sisa waktu combo, 0..1 — dipakai HUD untuk menggambar bilah timer combo.
  // Dijepit ke 1 supaya adegan screenshot (timer diset panjang) tidak meluber.
  comboFraction() {
    if (this.comboStreak === 0) return 0;
    return Math.min(1, Math.max(0, this.comboTimer / CONFIG.comboWindowSeconds));
  }
}
