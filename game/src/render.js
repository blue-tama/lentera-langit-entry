// render.js — semua gambar Lentera Langit di canvas 2D.
// Langit malam, bulan, atap festival, lampion, kunang-kunang, kelelawar,
// kembang api, HUD (skor atas, nyawa sudut, wave), dan layar judul/game over.

import { CONFIG } from './config.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  fit() {
    // Skala game ke jendela dan pusatkan; simpan pemetaan untuk mouse.
    const scale = Math.min(
      this.canvas.clientWidth / CONFIG.width,
      this.canvas.clientHeight / CONFIG.height,
    );
    const offsetX = (this.canvas.clientWidth - CONFIG.width * scale) / 2;
    const offsetY = (this.canvas.clientHeight - CONFIG.height * scale) / 2;
    this.scale = scale;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    // Isi seluruh kanvas dengan gradasi langit supaya tidak ada pita kosong.
    const ctx = this.ctx;
    const dpr = this.canvas.width / this.canvas.clientWidth;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    grad.addColorStop(0, CONFIG.colors.skyTop);
    grad.addColorStop(0.55, CONFIG.colors.skyMid);
    grad.addColorStop(1, CONFIG.colors.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, offsetX * dpr, offsetY * dpr);
  }

  // Ubah posisi mouse (piksel CSS relatif kanvas) ke koordinat logis game.
  toGame(cssX, cssY) {
    return {
      x: (cssX - (this.offsetX ?? 0)) / (this.scale ?? 1),
      y: (cssY - (this.offsetY ?? 0)) / (this.scale ?? 1),
    };
  }

  drawSky(world, time) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
    grad.addColorStop(0, c.skyTop);
    grad.addColorStop(0.55, c.skyMid);
    grad.addColorStop(1, c.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    // Bintang berkelip.
    for (const s of world.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.8 + s.twinkle));
      ctx.globalAlpha = a;
      ctx.fillStyle = c.star;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Bulan sabit — di bawah HUD supaya tidak menutupi teks wave.
    // Lingkaran bayangan memakai warna langit di ketinggian itu supaya menyatu.
    ctx.fillStyle = c.moon;
    ctx.beginPath();
    ctx.arc(770, 140, 40, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#101a45';
    ctx.beginPath();
    ctx.arc(784, 130, 34, 0, TAU);
    ctx.fill();

    // Atap rumah festival + lampu gantung di bawah.
    ctx.fillStyle = '#1b1440';
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.height);
    ctx.lineTo(0, 548);
    ctx.lineTo(90, 512);
    ctx.lineTo(180, 548);
    ctx.lineTo(270, 514);
    ctx.lineTo(360, 548);
    ctx.lineTo(470, 510);
    ctx.lineTo(580, 548);
    ctx.lineTo(690, 516);
    ctx.lineTo(800, 548);
    ctx.lineTo(880, 518);
    ctx.lineTo(960, 548);
    ctx.lineTo(960, CONFIG.height);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const x = 40 + i * 78;
      const glow = 0.5 + 0.5 * Math.sin(time * 2 + i * 1.3);
      ctx.globalAlpha = 0.5 + 0.5 * glow;
      ctx.fillStyle = i % 3 === 0 ? '#ff9d5c' : i % 3 === 1 ? '#ffd94a' : '#ff6b9d';
      ctx.beginPath();
      ctx.arc(x, 556 + (i % 2) * 8, 4, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawFirefly(f, time) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    const pulse = 0.55 + 0.45 * Math.sin(f.glow * 2);
    const color = f.golden ? c.golden : c.firefly;
    const glow = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.golden ? 30 : 20);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = pulse * 0.85;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.golden ? 30 : 20, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.golden ? 7 : 5, 0, TAU);
    ctx.fill();
    if (f.golden) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 12, 0, TAU);
      ctx.stroke();
    }
  }

  drawBat(b) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    const flap = Math.sin(b.flap) * 0.9;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.vx >= 0 ? 1 : -1, 1);
    ctx.fillStyle = c.bat;
    // Sayap mengepak.
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-16, -14 - flap * 12, -30, -4 - flap * 16);
    ctx.quadraticCurveTo(-16, 2, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(16, -14 - flap * 12, 30, -4 - flap * 16);
    ctx.quadraticCurveTo(16, 2, 0, 4);
    ctx.closePath();
    ctx.fill();
    // Badan + telinga.
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 9, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-11, -14);
    ctx.lineTo(-4, -8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(11, -14);
    ctx.lineTo(4, -8);
    ctx.closePath();
    ctx.fill();
    // Mata merah — ancaman terdekat harus terlihat.
    ctx.fillStyle = c.batEye;
    ctx.beginPath();
    ctx.arc(-4, -1, 2.2, 0, TAU);
    ctx.arc(4, -1, 2.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  drawLantern(p, time) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    const flicker = 0.85 + 0.15 * Math.sin(time * 9);
    const blink = p.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (blink) ctx.globalAlpha = 0.35;
    // Cahaya lampion.
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 64);
    glow.addColorStop(0, 'rgba(255, 179, 71, 0.55)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, TAU);
    ctx.fill();
    // Badan lampion kertas: elips bergaris.
    ctx.fillStyle = c.lanternBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 26, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#d96f2e';
    ctx.lineWidth = 2;
    for (const dy of [-16, -8, 0, 8, 16]) {
      ctx.beginPath();
      ctx.ellipse(0, dy, 22 - Math.abs(dy) * 0.55, 3, 0, 0, Math.PI);
      ctx.stroke();
    }
    // Api di dalam.
    ctx.fillStyle = `rgba(255, 220, 120, ${flicker})`;
    ctx.beginPath();
    ctx.ellipse(0, 4, 7, 11, 0, 0, TAU);
    ctx.fill();
    // Tali + rumbai.
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.strokeStyle = '#ff6b9d';
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(-4, 38);
    ctx.moveTo(0, 26);
    ctx.lineTo(0, 40);
    ctx.moveTo(0, 26);
    ctx.lineTo(4, 38);
    ctx.stroke();
    ctx.restore();
  }

  drawRocket(r) {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(255, 207, 94, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < r.trail.length; i++) {
      const t = r.trail[i];
      if (i === 0) ctx.moveTo(t.x, t.y);
      else ctx.lineTo(t.x, t.y);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.arc(r.x, r.y, 4, 0, TAU);
    ctx.fill();
  }

  drawSpark(s) {
    const ctx = this.ctx;
    const a = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = `hsl(${Math.floor(s.hue * 360)}, 95%, 65%)`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius * (0.5 + a * 0.5), 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // HUD: skor di ATAS tengah, nyawa di sudut kiri, wave di sudut kanan.
  drawHud(score, world) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = c.hudDim;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('SKOR', CONFIG.width / 2, 20);
    ctx.fillStyle = c.hudText;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(String(score.score), CONFIG.width / 2, 48);

    // Nyawa: lampion kecil di kiri atas.
    ctx.textAlign = 'left';
    ctx.fillStyle = c.hudDim;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('NYAWA', 18, 20);
    for (let i = 0; i < CONFIG.startLives; i++) {
      const x = 26 + i * 30;
      const y = 46;
      ctx.globalAlpha = i < world.lives ? 1 : 0.22;
      ctx.fillStyle = c.lanternBody;
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 11, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x, y + 2, 3, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Wave di kanan atas + progres kuota.
    ctx.textAlign = 'right';
    ctx.fillStyle = c.hudDim;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('WAVE', CONFIG.width - 18, 20);
    ctx.fillStyle = c.hudText;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(String(world.wave), CONFIG.width - 18, 46);
    ctx.fillStyle = c.hudDim;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(
      `${world.waveCollected}/${world.waveQuota} kunang-kunang`,
      CONFIG.width - 18,
      70,
    );

    // Combo di bawah skor, dengan bilah sisa waktu combo.
    if (score.comboStreak >= 2) {
      ctx.textAlign = 'center';
      ctx.fillStyle = score.multiplier >= 3 ? c.golden : c.firefly;
      ctx.font = 'bold 19px system-ui, sans-serif';
      ctx.fillText(
        `COMBO ×${score.multiplier}  (${score.comboStreak} beruntun)`,
        CONFIG.width / 2,
        82,
      );
      const barW = 120;
      const barX = CONFIG.width / 2 - barW / 2;
      ctx.fillStyle = 'rgba(255, 247, 214, 0.25)';
      ctx.fillRect(barX, 92, barW, 5);
      ctx.fillStyle = score.multiplier >= 3 ? c.golden : c.firefly;
      ctx.fillRect(barX, 92, barW * score.comboFraction(), 5);
    }
  }

  drawBanner(world) {
    if (world.waveBanner <= 0) return;
    const ctx = this.ctx;
    ctx.globalAlpha = Math.min(1, world.waveBanner);
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.colors.hudText;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(world.waveBannerText, CONFIG.width / 2, 170);
    ctx.globalAlpha = 1;
  }

  drawTitle(best) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    ctx.fillStyle = 'rgba(5, 8, 24, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('LENTERA LANGIT', CONFIG.width / 2, 190);
    ctx.fillStyle = c.hudText;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Terbangkan lampion • Kumpulkan kunang-kunang • Hindari kelelawar & kembang api', CONFIG.width / 2, 240);
    ctx.fillStyle = c.hudDim;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Panah / WASD atau mouse untuk bergerak  •  Emas = 50 poin, dekat bahaya', CONFIG.width / 2, 272);
    ctx.fillText('Combo beruntun menaikkan pengali sampai ×5  •  M = bisu', CONFIG.width / 2, 298);
    ctx.fillStyle = c.firefly;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Tekan SPASI / klik untuk mulai', CONFIG.width / 2, 360);
    if (best > 0) {
      ctx.fillStyle = c.hudDim;
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(`Skor terbaik: ${best}`, CONFIG.width / 2, 400);
    }
  }

  drawGameOver(score, world, best) {
    const ctx = this.ctx;
    const c = CONFIG.colors;
    ctx.fillStyle = 'rgba(5, 8, 24, 0.72)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = c.danger;
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('GAME OVER', CONFIG.width / 2, 170);
    ctx.fillStyle = c.hudDim;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('Lampionmu padam…', CONFIG.width / 2, 214);
    ctx.fillStyle = c.hudText;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('SKOR AKHIR', CONFIG.width / 2, 268);
    ctx.fillStyle = c.golden;
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(String(score.score), CONFIG.width / 2, 326);
    ctx.fillStyle = c.hudText;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText(
      `Wave ${world.wave}  •  ${score.firefliesCollected} kunang-kunang  •  Combo terbaik ${score.bestCombo}  •  Emas ${score.goldenCollected}`,
      CONFIG.width / 2,
      384,
    );
    if (score.score >= best && score.score > 0) {
      ctx.fillStyle = c.golden;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText('★ SKOR TERBAIK BARU! ★', CONFIG.width / 2, 420);
    } else {
      ctx.fillStyle = c.hudDim;
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(`Skor terbaik: ${best}`, CONFIG.width / 2, 420);
    }
    ctx.fillStyle = c.firefly;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Tekan R / Enter / klik untuk main lagi', CONFIG.width / 2, 470);
  }

  drawFloaters(world) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui, sans-serif';
    for (const fl of world.floaters) {
      ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;
  }

  render(state) {
    const { world, score, phase, best, time } = state;
    const ctx = this.ctx;
    ctx.save();
    this.fit();
    if (world.shake > 0) {
      const s = world.shake * 22;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    this.drawSky(world, time);
    for (const r of world.rockets) this.drawRocket(r);
    for (const s of world.sparks) this.drawSpark(s);
    for (const f of world.fireflies) this.drawFirefly(f, time);
    for (const b of world.bats) this.drawBat(b);
    ctx.globalAlpha = 1;
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = '#ffcf5e';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (phase !== 'gameover') this.drawLantern(world.player, time);
    this.drawFloaters(world);
    this.drawHud(score, world);
    this.drawBanner(world);
    if (phase === 'title') this.drawTitle(best);
    if (phase === 'gameover') this.drawGameOver(score, world, best);
    ctx.restore();
  }
}
