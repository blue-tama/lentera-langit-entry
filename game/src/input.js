// input.js — keyboard + mouse untuk Lentera Langit.
// Menyimpan tombol yang sedang ditekan dan mana yang baru ditekan pada
// frame ini (deteksi tepi), supaya mulai/restart merespons di frame yang sama.

const MOVE_KEYS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
};

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    this.mouseX = null;
    this.mouseY = null;
    this.mouseActive = false;
    this.mouseClicked = false;
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (event.code in MOVE_KEYS || event.code === 'Space') {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.reset();
    });
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      this.mouseActive = true;
      this.mouseClicked = true;
    });
  }

  // Vektor gerak ternormalisasi dari tombol yang ditahan (-1..1 per sumbu).
  moveVector() {
    let x = 0;
    let y = 0;
    for (const code of this.held) {
      const dir = MOVE_KEYS[code];
      if (dir) {
        x += dir[0];
        y += dir[1];
      }
    }
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y, active: len > 0 };
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  // Apakah pemain menekan tombol mulai/restart pada frame ini?
  startPressed() {
    return (
      this.pressed.has('Space') ||
      this.pressed.has('Enter') ||
      this.pressed.has('KeyR') ||
      this.mouseClicked
    );
  }

  mutePressed() {
    return this.pressed.has('KeyM');
  }

  // Kosongkan semua tombol yang ditahan (dipakai saat jendela kehilangan fokus).
  reset() {
    this.held.clear();
    this.pressed.clear();
    this.mouseActive = false;
  }

  endFrame() {
    this.pressed.clear();
    this.mouseClicked = false;
  }
}
