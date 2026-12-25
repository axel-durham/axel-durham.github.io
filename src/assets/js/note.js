// A note page: the note's own field, enormous, across the top, and more country down the side.
import { chance, fieldKind, paint, plant, theme, turbines } from './land.js';
import { isNight } from './theme.js';

const over = document.querySelector('.over canvas');
const swath = document.querySelector('.swath');
const seed = +over.dataset.field;
const density = Math.min(2, devicePixelRatio || 1);

function drawOver(T) {
  const W = (over.width = Math.round(over.clientWidth * density)),
    H = (over.height = Math.round(over.clientHeight * density));
  const tile = Math.max(W * 0.46, 400 * density),
    plots = new Map();
  // The note's field goes in first, so its neighbors take other colors.
  plant(plots, T, { i: 2, j: 1, kind: 'pivot', seed, crop: T.stage[over.dataset.stage] });
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++)
      if (i !== 2 || j !== 1) plant(plots, T, { i, j, kind: 'pivot', seed: seed + i * 13 + j * 71 + 60 });
  const view = [2.5 - W / tile / 2, 1.5 - (H * 0.42) / tile, W / tile, H / tile];
  paint(over.getContext('2d'), { T, plots, cols: 5, rows: 3, view, box: [0, 0, W, H] });
}

// Eleven rows, repeated for as long as the note is. 'column,row'
const ROWS = 11;
const SIDE = {
  '1,1': 'wind',
  '0,3': 'cotton',
  '2,5': 'wind',
  '0,7': 'wind',
  '1,8': 'cotton',
  '3,2': 'cotton',
};
let url;
function drawSwath(T) {
  const width = swath.clientWidth;
  if (width < 60) {
    swath.style.backgroundImage = '';
    return;
  }
  const cols = Math.max(1, Math.round(width / 150)),
    c = (width * density) / cols,
    plots = new Map(),
    canvas = document.createElement('canvas');
  canvas.width = Math.round(c * cols);
  canvas.height = Math.round(c * ROWS);
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < cols; i++) {
      const own = seed + i * 311 + j * 977 + 5;
      const kind = SIDE[(cols === 1 ? j % 2 : i) + ',' + j] || fieldKind(chance(own));
      plant(plots, T, { i, j, kind, seed: own });
    }
  const g = canvas.getContext('2d');
  paint(g, { T, plots, cols, rows: ROWS, box: [0, 0, canvas.width, canvas.height] });
  for (const { i, j, kind } of plots.values())
    if (kind === 'wind') {
      g.setTransform(c, 0, 0, c, i * c, j * c);
      turbines(g, T, 0.6 + j * 0.31);
    }
  return new Promise((done) => {
    canvas.toBlob(
      async (blob) => {
        const old = url,
          picture = new Image();
        url = picture.src = URL.createObjectURL(blob);
        await picture.decode().catch(() => {});
        swath.style.backgroundImage = `url(${url})`;
        if (old) URL.revokeObjectURL(old);
        done();
      },
      'image/webp',
      0.92,
    );
  });
}

function draw() {
  const T = theme(isNight());
  drawOver(T);
  return drawSwath(T);
}

let width = 0;
new ResizeObserver(() => {
  if (over.clientWidth !== width) {
    width = over.clientWidth;
    draw();
  }
}).observe(over);
document.addEventListener('themechange', (e) => e.detail.push(draw()));
