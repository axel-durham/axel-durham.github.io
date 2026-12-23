// <patch-grid></patch-grid>: a landscape cut into the squares a vision model would see.
// An example of an interactive figure: put a module here, load it from a note, use its tag in the Markdown.
import { BARE, T, path, pick, pivot, rng, use } from '../draw.js';
import { isNight } from '../theme.js';

const SIDE = 336; // pixels in the picture
const SIZES = [56, 28, 14, 8];

function house(g, q, x, y) {
  g.fillStyle = '#fff';
  g.fillRect(x * q, (y + 4) * q, 10 * q, 6 * q);
  path(g, [
    [x * q, (y + 4) * q],
    [(x + 5) * q, y * q],
    [(x + 10) * q, (y + 4) * q],
  ]);
  g.fill();
  g.fillStyle = '#0c2033';
  g.fillRect((x + 4) * q, (y + 6.5) * q, 2.4 * q, 3.5 * q);
}

function landscape() {
  use(isNight());
  const P = SIDE * 3,
    u = P / 2.4,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = P;
  const g = canvas.getContext('2d');
  g.translate(-u * 0.3, -u * 0.35);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const r = rng(i * 5 + j * 11 + 70);
      g.fillStyle = pick(r, BARE);
      g.fillRect(i * u, j * u, u, u);
      pivot(
        g,
        (i + 0.5) * u,
        (j + 0.5) * u,
        u * 0.48,
        r,
        i === 1 && j === 1 ? !isNight() : (i + j) % 2 ? 'young' : undefined,
      );
    }
  g.strokeStyle = T.roads;
  g.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    path(g, [
      [i * u, 0],
      [i * u, 3 * u],
    ]);
    g.stroke();
    path(g, [
      [0, i * u],
      [3 * u, i * u],
    ]);
    g.stroke();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  house(g, 3, 212, 128);
  return canvas;
}

customElements.define(
  'patch-grid',
  class extends HTMLElement {
    size = 14;

    connectedCallback() {
      this.innerHTML = `
      <canvas role="img" aria-label="A landscape cut into square patches, with one tiny white house"></canvas>
      <div>
        <div aria-live="polite"><b></b>squares</div>
        <p id="patch-label">Pixels per side</p>
        <div role="group" aria-labelledby="patch-label">${SIZES.map((n) => `<button type="button" value="${n}">${n}</button>`).join('')}</div>
      </div>`;
      this.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        if (button) {
          this.size = +button.value;
          this.cut();
        }
      });
      this.redraw = () => {
        this.picture = landscape();
        this.cut();
      };
      document.addEventListener('themechange', this.redraw);
      this.redraw();
    }

    disconnectedCallback() {
      document.removeEventListener('themechange', this.redraw);
    }

    cut() {
      const n = this.size,
        k = 3,
        m = SIDE / n,
        gap = n > 20 ? 2.6 : n > 10 ? 1.6 : 0.9;
      const canvas = this.querySelector('canvas');
      canvas.width = canvas.height = SIDE * k;
      const g = canvas.getContext('2d');
      for (let j = 0; j < m; j++)
        for (let i = 0; i < m; i++) {
          g.drawImage(
            this.picture,
            i * n * k,
            j * n * k,
            n * k,
            n * k,
            (i * n + gap / 2) * k,
            (j * n + gap / 2) * k,
            (n - gap) * k,
            (n - gap) * k,
          );
        }
      this.querySelector('b').textContent = (m * m).toLocaleString('en-US');
      for (const b of this.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.value === n);
    }
  },
);
