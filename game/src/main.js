// main.js — loop game dan mesin fase Lentera Langit.
// Fase: title -> playing -> gameover -> (R/Enter/klik) -> playing.
// Membuka hook window.__lentera untuk play-test otomatis (baca state,
// paksa tabrakan, mulai ulang) — hook ini tidak memuat apa pun dari luar.

import { CONFIG } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { ScoreKeeper } from './score.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '20261202') || 20261202;

const input = new Input(canvas);
const sounds = new SoundBank();
const score = new ScoreKeeper();
const world = new World(shotName ? seed : (Date.now() % 2147483647));
const renderer = new Renderer(canvas);

const game = {
  phase: 'title',
  world,
  score,
  best: 0,
  time: 0,
  muted: false,
};

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(canvas.clientWidth * dpr);
  canvas.height = Math.floor(canvas.clientHeight * dpr);
}

function startGame() {
  score.reset();
  world.reset(Date.now() % 2147483647);
  game.phase = 'playing';
  sounds.unlock();
  sounds.startJingle();
  announce(`Wave 1. Skor 0, nyawa ${world.lives}.`);
}

function endGame() {
  game.phase = 'gameover';
  if (score.score > game.best) game.best = score.score;
  announce(`Game over. Skor akhir ${score.score}. Tekan R untuk main lagi.`);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000 || 0.016);
  frame.last = now;
  game.time += dt;

  if (input.mutePressed()) {
    game.muted = sounds.toggleMute();
  }

  if (game.phase === 'title') {
    // Dunia hidup di belakang judul: kunang-kunang melayang.
    world.time += dt;
    if (world.fireflies.length < 6 && Math.random() < dt * 0.8) {
      world.spawnFirefly(Math.random() < 0.1);
    }
    for (const f of world.fireflies) {
      f.phase += dt * f.speed;
      f.x = f.baseX + Math.sin(f.phase) * 26;
      f.y = f.baseY + Math.cos(f.phase * 0.7) * 18;
      f.glow += dt * 3;
    }
    if (input.startPressed()) {
      sounds.unlock();
      startGame();
    }
  } else if (game.phase === 'playing') {
    score.update(dt);
    // Petakan mouse ke koordinat logis game (kanvas dipusatkan + diskala).
    if (input.mouseX !== null && input.mouseY !== null) {
      const g = renderer.toGame(input.mouseX, input.mouseY);
      input.gameX = g.x;
      input.gameY = g.y;
    }
    world.update(dt, input, score, sounds);
    if (world.lives <= 0) endGame();
  } else if (game.phase === 'gameover') {
    world.time += dt;
    if (input.startPressed()) startGame();
  }

  renderer.render(game);
  input.endFrame();
  requestAnimationFrame(frame);
}

function boot() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  if (shotName) {
    applyShot(game, shotName, seed);
    game.time = 1.5;
    world.time = 1.5;
  }
  // Hook play-test: baca state & kendalikan game dari luar tanpa DOM.
  window.__lentera = {
    game,
    start: startGame,
    state() {
      return {
        phase: game.phase,
        score: score.score,
        lives: world.lives,
        wave: world.wave,
        combo: score.comboStreak,
        multiplier: score.multiplier,
        fireflies: world.fireflies.length,
        bats: world.bats.length,
        player: { x: Math.round(world.player.x), y: Math.round(world.player.y) },
      };
    },
    hurt(reason) {
      return world.hurtPlayer(reason ?? 'debug');
    },
    // Ledakkan kembang api di titik tertentu (untuk screenshot yang hidup).
    fireworkBurst(x, y) {
      world.explodeRocket({ x, y, hue: Math.random() });
    },
    spawnBatAtPlayer() {
      world.bats.push({
        x: world.player.x,
        y: world.player.y,
        vx: 0,
        vy: 0,
        flap: 0,
        radius: CONFIG.batRadius,
      });
    },
    collectOne(golden) {
      world.spawnFirefly(Boolean(golden), world.player.x, world.player.y);
    },
  };
  requestAnimationFrame(frame);
}

boot();
