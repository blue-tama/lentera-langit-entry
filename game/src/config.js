// config.js — semua angka penyeimbang Lentera Langit di satu tempat.
// Mengubah angka di sini mengubah rasa game tanpa menyentuh logika lain.

export const CONFIG = {
  // Ukuran logis kanvas; render.js menyesuaikannya ke jendela.
  width: 960,
  height: 600,

  // Lampion pemain.
  playerRadius: 22,
  playerSpeed: 340,
  playerAccel: 2600,
  playerFriction: 6.5,
  startLives: 3,
  invulnerableSeconds: 2.0,

  // Kunang-kunang.
  fireflyRadius: 9,
  fireflyBaseSpeed: 26,
  fireflyDrift: 34,
  fireflyScore: 10,
  goldenScore: 50,
  goldenChance: 0.09,
  comboWindowSeconds: 1.5,
  comboStep: 5, // tiap 5 beruntun, pengali +1
  comboMaxMultiplier: 5,

  // Kelelawar.
  batRadius: 16,
  batBaseSpeed: 120,

  // Kembang api.
  rocketSpeed: 320,
  sparkCount: 26,
  sparkRadius: 4,
  sparkLifeSeconds: 1.4,

  // Wave: naik tiap kuota kunang-kunang terkumpul.
  waveQuotaBase: 10,
  waveQuotaPerWave: 3,
  waveBonusPerWave: 25,
  bannerSeconds: 2.2,

  // Spawn per detik pada wave 1; tiap wave dikali waveScalePerWave.
  spawnFirefliesPerSecond: 1.1,
  spawnBatsPerSecond: 0.35,
  spawnRocketsPerSecond: 0.5,
  waveScalePerWave: 0.22,
  maxFireflies: 14,
  maxBats: 7,

  // Palet malam festival.
  colors: {
    skyTop: '#0a1030',
    skyMid: '#16224f',
    skyBottom: '#3a2a5e',
    moon: '#ffe9a8',
    star: '#ffffff',
    firefly: '#b6ff5e',
    golden: '#ffd94a',
    bat: '#2b2135',
    batEye: '#ff5a5a',
    lanternBody: '#ff9d5c',
    lanternGlow: '#ffb347',
    spark: '#ffcf5e',
    hudText: '#fff7d6',
    hudDim: '#c9bfff',
    danger: '#ff6b6b',
  },
};
