// world.js — semua entitas Lentera Langit: lampion, kunang-kunang,
// kelelawar, roket dan percikan kembang api. Spawn, gerak, dan tabrakan
// tinggal di sini; gambar tinggal di render.js.

import { CONFIG } from './config.js';
import { chance, makeRng, range } from './random.js';

export class World {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.time = 0;
    this.wave = 1;
    this.waveCollected = 0;
    this.waveQuota = this.quotaFor(1);
    this.lives = CONFIG.startLives;
    this.player = {
      x: CONFIG.width / 2,
      y: CONFIG.height * 0.62,
      vx: 0,
      vy: 0,
      radius: CONFIG.playerRadius,
      invulnerable: 0,
    };
    this.fireflies = [];
    this.bats = [];
    this.rockets = [];
    this.sparks = [];
    this.particles = [];
    this.floaters = [];
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: this.rng() * CONFIG.width,
        y: this.rng() * CONFIG.height * 0.7,
        r: range(this.rng, 0.6, 1.8),
        twinkle: range(this.rng, 0, Math.PI * 2),
      });
    }
    this.spawnFireflyTimer = 0.2;
    this.spawnBatTimer = 2.5;
    this.spawnRocketTimer = 1.6;
    this.waveBanner = 0;
    this.waveBannerText = '';
    this.shake = 0;
    this.events = [];
  }

  quotaFor(wave) {
    return CONFIG.waveQuotaBase + (wave - 1) * CONFIG.waveQuotaPerWave;
  }

  waveScale() {
    return 1 + (this.wave - 1) * CONFIG.waveScalePerWave;
  }

  reset(seed) {
    const fresh = new World(seed);
    Object.assign(this, fresh);
  }

  spawnFirefly(golden, nearX, nearY) {
    const x = nearX ?? range(this.rng, 50, CONFIG.width - 50);
    const y = nearY ?? range(this.rng, 90, CONFIG.height - 120);
    this.fireflies.push({
      x,
      y,
      baseX: x,
      baseY: y,
      phase: this.rng() * Math.PI * 2,
      speed: range(this.rng, 0.6, 1.4),
      radius: CONFIG.fireflyRadius,
      golden: Boolean(golden),
      glow: range(this.rng, 0, Math.PI * 2),
    });
  }

  spawnBat() {
    const fromLeft = this.rng() < 0.5;
    const speed = CONFIG.batBaseSpeed * this.waveScale() * range(this.rng, 0.8, 1.25);
    this.bats.push({
      x: fromLeft ? -30 : CONFIG.width + 30,
      y: range(this.rng, 80, CONFIG.height - 140),
      vx: fromLeft ? speed : -speed,
      vy: range(this.rng, -24, 24),
      flap: this.rng() * Math.PI * 2,
      radius: CONFIG.batRadius,
    });
  }

  spawnRocket() {
    this.rockets.push({
      x: range(this.rng, 80, CONFIG.width - 80),
      y: CONFIG.height + 10,
      vy: -CONFIG.rocketSpeed * range(this.rng, 0.85, 1.1),
      burstY: range(this.rng, 90, 200),
      hue: this.rng(),
      trail: [],
    });
  }

  explodeRocket(rocket) {
    this.events.push({ type: 'firework' });
    for (let i = 0; i < CONFIG.sparkCount; i++) {
      const angle = (i / CONFIG.sparkCount) * Math.PI * 2 + this.rng() * 0.3;
      const speed = range(this.rng, 60, 190);
      this.sparks.push({
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: CONFIG.sparkLifeSeconds * range(this.rng, 0.7, 1),
        maxLife: CONFIG.sparkLifeSeconds,
        radius: CONFIG.sparkRadius,
        hue: rocket.hue,
      });
    }
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: rocket.x,
        y: rocket.y,
        vx: range(this.rng, -40, 40),
        vy: range(this.rng, -60, 10),
        life: range(this.rng, 0.4, 0.9),
        maxLife: 0.9,
        size: range(this.rng, 1.5, 3.5),
      });
    }
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  hurtPlayer(reason) {
    if (this.player.invulnerable > 0) return false;
    this.lives -= 1;
    this.player.invulnerable = CONFIG.invulnerableSeconds;
    this.shake = 0.35;
    this.events.push({ type: 'hit', reason });
    return true;
  }

  update(dt, input, score, sounds) {
    this.time += dt;
    if (this.waveBanner > 0) this.waveBanner -= dt;
    if (this.shake > 0) this.shake -= dt;

    // --- gerak lampion: keyboard (percepatan) atau mouse (mengikuti) ---
    const p = this.player;
    if (p.invulnerable > 0) p.invulnerable -= dt;
    const move = input.moveVector();
    if (move.active) {
      p.vx += move.x * CONFIG.playerAccel * dt;
      p.vy += move.y * CONFIG.playerAccel * dt;
    } else if (input.mouseActive && input.gameX !== undefined && input.gameX !== null) {
      // Mouse: lampion mengikuti kursor (koordinat logis dari renderer).
      const tx = input.gameX;
      const ty = input.gameY;
      p.vx += (tx - p.x) * 10 * dt;
      p.vy += (ty - p.y) * 10 * dt;
    }
    const drag = Math.exp(-CONFIG.playerFriction * dt);
    p.vx *= drag;
    p.vy *= drag;
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > CONFIG.playerSpeed) {
      p.vx = (p.vx / speed) * CONFIG.playerSpeed;
      p.vy = (p.vy / speed) * CONFIG.playerSpeed;
    }
    p.x = Math.max(30, Math.min(CONFIG.width - 30, p.x + p.vx * dt));
    p.y = Math.max(70, Math.min(CONFIG.height - 30, p.y + p.vy * dt));

    // --- spawn ---
    const scale = this.waveScale();
    this.spawnFireflyTimer -= dt;
    if (this.spawnFireflyTimer <= 0 && this.fireflies.length < CONFIG.maxFireflies) {
      this.spawnFireflyTimer = 1 / (CONFIG.spawnFirefliesPerSecond * scale);
      this.spawnFirefly(chance(this.rng, CONFIG.goldenChance));
    }
    this.spawnBatTimer -= dt;
    if (this.spawnBatTimer <= 0 && this.bats.length < CONFIG.maxBats) {
      this.spawnBatTimer = 1 / (CONFIG.spawnBatsPerSecond * scale);
      this.spawnBat();
    }
    this.spawnRocketTimer -= dt;
    if (this.spawnRocketTimer <= 0) {
      this.spawnRocketTimer = 1 / (CONFIG.spawnRocketsPerSecond * scale);
      this.spawnRocket();
    }

    // --- kunang-kunang: melayang + berkedip; tangkap saat bersentuhan ---
    for (let i = this.fireflies.length - 1; i >= 0; i--) {
      const f = this.fireflies[i];
      f.phase += dt * f.speed;
      f.x = f.baseX + Math.sin(f.phase) * 26;
      f.y = f.baseY + Math.cos(f.phase * 0.7) * 18;
      f.glow += dt * 3;
      const dx = f.x - p.x;
      const dy = f.y - p.y;
      if (dx * dx + dy * dy < (f.radius + p.radius) * (f.radius + p.radius)) {
        const gained = score.collectFirefly(f.golden);
        this.events.push({ type: f.golden ? 'golden' : 'collect', gained });
        this.addFloater(
          f.x,
          f.y - 18,
          `+${gained}`,
          f.golden ? CONFIG.colors.golden : CONFIG.colors.firefly,
        );
        this.fireflies.splice(i, 1);
        this.waveCollected += 1;
        if (this.waveCollected >= this.waveQuota) {
          this.wave += 1;
          this.waveCollected = 0;
          this.waveQuota = this.quotaFor(this.wave);
          const bonus = score.waveBonus(this.wave - 1);
          this.waveBanner = CONFIG.bannerSeconds;
          this.waveBannerText = `WAVE ${this.wave}  •  BONUS +${bonus}`;
          this.events.push({ type: 'wave', wave: this.wave });
        }
      }
    }

    // --- kelelawar: terbang lurus, mengepak; tabrakan = nyawa -1 ---
    for (let i = this.bats.length - 1; i >= 0; i--) {
      const b = this.bats[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(this.time * 3 + b.flap) * 14 * dt;
      b.flap += dt * 10;
      if (b.x < -50 || b.x > CONFIG.width + 50) {
        this.bats.splice(i, 1);
        continue;
      }
      const dx = b.x - p.x;
      const dy = b.y - p.y;
      if (dx * dx + dy * dy < (b.radius + p.radius - 6) * (b.radius + p.radius - 6)) {
        if (this.hurtPlayer('Kelelawar menabrak lampion!')) {
          score.breakCombo();
          this.addFloater(p.x, p.y - 34, 'KELELAWAR!', CONFIG.colors.danger);
          this.bats.splice(i, 1);
        }
      }
    }

    // --- roket naik, meledak jadi percikan; percikan = bahaya ---
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.y += r.vy * dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();
      if (r.y <= r.burstY) {
        this.explodeRocket(r);
        this.rockets.splice(i, 1);
      }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy += 160 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const dx = s.x - p.x;
      const dy = s.y - p.y;
      if (dx * dx + dy * dy < (s.radius + p.radius - 4) * (s.radius + p.radius - 4)) {
        if (this.hurtPlayer('Percikan kembang api membakar lampion!')) {
          score.breakCombo();
          this.addFloater(p.x, p.y - 34, 'KEMBANG API!', CONFIG.colors.danger);
          this.sparks.splice(i, 1);
        }
      }
    }

    // --- partikel & teks melayang ---
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const fl = this.floaters[i];
      fl.life -= dt;
      fl.y -= 28 * dt;
      if (fl.life <= 0) this.floaters.splice(i, 1);
    }

    // --- bunyi dari event frame ini ---
    for (const event of this.events) {
      if (event.type === 'collect') sounds.collect(score.comboStreak);
      else if (event.type === 'golden') sounds.collectGolden();
      else if (event.type === 'hit') sounds.hit();
      else if (event.type === 'firework') sounds.fireworkPop();
      else if (event.type === 'wave') sounds.waveHorn();
    }
    this.events.length = 0;
  }
}
