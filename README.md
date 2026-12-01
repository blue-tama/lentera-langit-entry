# Lentera Langit

[![best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/blue-tama/lentera-langit-entry/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/blue-tama/lentera-langit-entry/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

**Lentera Langit** adalah game arcade 2D untuk browser: kamu menerbangkan
sebuah lampion kertas di langit malam festival. Kumpulkan kunang-kunang untuk
poin, hindari kelelawar, dan jangan sampai tersambar ledakan kembang api.
Setiap wave makin cepat dan makin padat — satu aturan yang dipahami dalam
sepuluh detik, seratus ronde untuk dikuasai.

## Cara main

- **Gerak:** tombol panah / WASD, atau gerakkan mouse — lampion mengikuti
  kursor dengan lembut.
- **Kumpulkan kunang-kunang** untuk poin. Ambil berurutan tanpa jeda untuk
  membangun **combo** — makin panjang combo, makin besar poin tiap
  kunang-kunang.
- **Kunang-kunang emas** langka bernilai 50 poin, tapi selalu muncul dekat
  bahaya. Risiko dibayar mahal.
- **Kelelawar** dan **percikan kembang api** mengurangi satu nyawa saat
  menyentuh lampion. Kamu punya 3 nyawa.
- **Wave naik** setiap kali kuota kunang-kunang wave itu terkumpul.
- **Mulai / restart instan:** tekan Spasi, R, Enter, atau klik.

## Skor

| Aksi | Poin |
| --- | --- |
| Kunang-kunang | 10 × pengali combo |
| Kunang-kunang emas | 50 × pengali combo |
| Bonus naik wave | 25 × nomor wave |

Pengali combo naik +1 setiap 5 kunang-kunang beruntun (maksimal ×5) dan
reset kalau 1,5 detik tidak mengambil apa-apa, atau kalau terkena bahaya.

## Suara

Semua suara disintesis langsung dengan WebAudio — petikan pentatonik saat
mengumpulkan (nadanya naik bersama combo), dentum saat terkena, letupan
kembang api, dan pad malam yang lembut. Tanpa file suara eksternal.
Tekan **M** untuk bisu.

## Menjalankan

Buka `game/index.html` lewat server statis apa pun (bukan `file://`, karena
modul ES butuh HTTP), misal dari root repo:

```sh
node serve.ts
```

lalu buka http://localhost:8080 di desktop Chrome. Game tidak melakukan
satu pun network request: semua script, gambar, dan suara ada di dalam
`game/` atau digambar langsung di canvas.

Screenshot di `screenshots/` diambil dari game yang sedang berjalan lewat
mode adegan deterministik (`?shot=start|play|wave|gameover&seed=...`),
bukan gambar tempelan — tiap adegan ditata oleh kode game yang sama.

## Struktur kode

Semua file di bawah `game/src/` punya satu tugas yang jelas:

- `config.js` — semua angka penyeimbang game di satu tempat.
- `random.js` — RNG ber-seed (mulberry32) untuk adegan screenshot yang
  deterministik.
- `input.js` — keyboard + mouse, dengan deteksi tepi tombol.
- `audio.js` — semua bunyi WebAudio yang disintesis.
- `score.js` — skor, combo, dan bonus wave.
- `world.js` — semua entitas (lampion, kunang-kunang, kelelawar, kembang api)
  serta spawn, gerak, dan tabrakan.
- `render.js` — semua gambar canvas, HUD, dan layar judul / game over.
- `shots.js` — adegan deterministik untuk screenshot (`?shot=`).
- `main.js` — loop game dan mesin fase (judul → main → game over).

`main.ts` di root repo menyalin `game/` dan `screenshots/` ke `/output`
(atau `MAKEFUN_OUTPUT_DIR`) dan menulis `/output/dossier.json` dengan
`buildDossier` dari `vendor/makefun-game.ts`.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
