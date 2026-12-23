// A note page: the note's own field, enormous, across the top, and more country down the side.
import { BARE, T, cell, grain, path, pivot, rng, turbines, use } from './draw.js';
import { CROP } from './discs.js';
import { isNight } from './theme.js';

const over = document.querySelector('.over canvas');
const swath = document.querySelector('.swath');
const seed = +over.dataset.field;
const density = Math.min(2, devicePixelRatio || 1);

function context(canvas, W, H) {
  canvas.width = W * density;
  canvas.height = H * density;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.scale(density, density);
  return g;
}

function drawOver() {
  const W = over.clientWidth,
    H = over.clientHeight,
    g = context(over, W, H);
  const c = Math.max(W * 0.62, 460),
    ox = W / 2 - c / 2,
    oy = H * 0.42 - c / 2;
  for (let i = -2; i < 3; i++)
    for (let j = -1; j < 2; j++) {
      const own = i === 0 && j === 0;
      g.fillStyle = BARE[(i + j * 2 + 9) % 3];
      g.fillRect(ox + i * c, oy + j * c, c, c);
      pivot(
        g,
        ox + (i + 0.5) * c,
        oy + (j + 0.5) * c,
        c * 0.485,
        rng(own ? seed : i * 13 + j * 7 + 60 + seed),
        own ? CROP[over.dataset.stage] : i > 0 ? false : 'young',
      );
    }
  g.strokeStyle = T.roads;
  g.lineWidth = 8;
  for (let i = -2; i < 4; i++) {
    path(g, [
      [ox + i * c, 0],
      [ox + i * c, H],
    ]);
    g.stroke();
    path(g, [
      [0, oy + i * c],
      [W, oy + i * c],
    ]);
    g.stroke();
  }
  grain(g, over.width, over.height);
}

// Eleven rows, repeated for as long as the note is. [column, row]
const ROWS = 11;
const SIDE = { '1,1': 'wind', '0,3': 'cotton', '0,7': 'wind', '1,8': 'cotton', '0,10': 'town' };
let url;
function drawSwath() {
  const W = swath.clientWidth;
  if (W < 60) {
    swath.style.backgroundImage = '';
    return;
  }
  const cols = W > 220 ? 2 : 1,
    c = W / cols,
    H = c * ROWS,
    canvas = document.createElement('canvas'),
    g = context(canvas, W, H);
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < cols; i++) {
      const r = rng(i * 41 + j * 17 + 5 + seed),
        p = r();
      const what = SIDE[(cols === 1 ? j % 2 : i) + ',' + j] || (p < 0.72 ? 'pivot' : 'strips');
      cell(g, what, i * c, j * c, c, r);
      if (what === 'wind') {
        g.save();
        g.beginPath();
        g.rect(i * c, j * c, c, c);
        g.clip();
        g.translate(i * c, j * c);
        g.scale(c, c);
        turbines(g, 0.6 + j * 0.31);
        g.restore();
      }
    }
  g.strokeStyle = T.roads;
  g.lineWidth = 2;
  for (let i = 0; i <= cols; i++) {
    path(g, [
      [i * c, 0],
      [i * c, H],
    ]);
    g.stroke();
  }
  for (let j = 0; j <= ROWS; j++) {
    path(g, [
      [0, j * c],
      [W, j * c],
    ]);
    g.stroke();
  }
  grain(g, canvas.width, canvas.height);
  canvas.toBlob(
    (blob) => {
      const old = url;
      url = URL.createObjectURL(blob);
      swath.style.backgroundImage = `url(${url})`;
      if (old) URL.revokeObjectURL(old);
    },
    'image/webp',
    0.92,
  );
}

function draw() {
  use(isNight());
  drawOver();
  drawSwath();
}

let width = 0;
new ResizeObserver(() => {
  if (over.clientWidth !== width) {
    width = over.clientWidth;
    draw();
  }
}).observe(over);
document.addEventListener('themechange', draw);
