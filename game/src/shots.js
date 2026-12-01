// shots.js — adegan deterministik untuk screenshot (?shot=...&seed=...).
// Setiap adegan menata dunia dari kode game yang sama (bukan gambar tempelan),
// supaya screenshot adalah render asli game ini.

import { CONFIG } from './config.js';
import { makeRng, range } from './random.js';

function scatterFireflies(world, count, rng) {
  for (let i = 0; i < count; i++) {
    world.spawnFirefly(rng() < 0.12, range(rng, 90, CONFIG.width - 90), range(rng, 110, 420));
  }
}

function scatterBats(world, count, rng) {
  for (let i = 0; i < count; i++) {
    world.spawnBat();
    const b = world.bats[world.bats.length - 1];
    b.x = range(rng, 120, CONFIG.width - 120);
    b.y = range(rng, 120, 420);
  }
}

export function applyShot(game, name, seed) {
  const rng = makeRng(seed);
  const { world, score } = game;
  const known = ['start', 'play', 'wave', 'gameover'];
  if (!known.includes(name)) {
    // Nama adegan tak dikenal: pakai 'play' supaya screenshot tetap valid.
    name = 'play';
  }
  if (name === 'start') {
    game.phase = 'title';
    world.reset(seed);
    scatterFireflies(world, 9, rng);
    scatterBats(world, 2, rng);
    world.player.x = CONFIG.width / 2;
    world.player.y = 380;
    return;
  }
  if (name === 'play') {
    game.phase = 'playing';
    world.reset(seed);
    score.score = 1250;
    score.comboStreak = 7;
    score.multiplier = 2;
    score.comboTimer = 99;
    score.bestCombo = 7;
    score.firefliesCollected = 21;
    world.wave = 2;
    world.waveCollected = 6;
    world.waveQuota = world.quotaFor(2);
    scatterFireflies(world, 10, rng);
    scatterBats(world, 3, rng);
    world.spawnRocket();
    world.rockets[0].x = 700;
    world.rockets[0].y = 260;
    world.player.x = 430;
    world.player.y = 480;
    return;
  }
  if (name === 'wave') {
    game.phase = 'playing';
    world.reset(seed);
    score.score = 3420;
    score.comboStreak = 12;
    score.multiplier = 3;
    score.comboTimer = 99;
    score.bestCombo = 12;
    score.firefliesCollected = 58;
    score.goldenCollected = 3;
    world.wave = 5;
    world.waveCollected = 9;
    world.waveQuota = world.quotaFor(5);
    world.waveBanner = 99;
    world.waveBannerText = 'WAVE 5  •  BONUS +100';
    scatterFireflies(world, 12, rng);
    scatterBats(world, 5, rng);
    world.spawnRocket();
    world.rockets[0].x = 250;
    world.rockets[0].y = 200;
    world.explodeRocket({ x: 720, y: 170, hue: 0.08 });
    world.player.x = 480;
    world.player.y = 470;
    return;
  }
  if (name === 'gameover') {
    game.phase = 'gameover';
    world.reset(seed);
    score.score = 4860;
    score.comboStreak = 0;
    score.multiplier = 1;
    score.bestCombo = 14;
    score.firefliesCollected = 83;
    score.goldenCollected = 4;
    world.wave = 6;
    world.lives = 0;
    scatterFireflies(world, 6, rng);
    scatterBats(world, 2, rng);
    game.best = 4860;
    return;
  }
}
