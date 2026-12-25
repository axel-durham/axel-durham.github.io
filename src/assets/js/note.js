// A note page: one row of country across the top, with the note's own field in it.
import { chance, fieldKind, paint, plant, theme, turbines } from './land.js';
import { isNight } from './theme.js';

const strip = document.querySelector('.strip');
const canvas = strip.querySelector('canvas');
const seed = +canvas.dataset.field;

function draw() {
  const T = theme(isNight()),
    cols = +getComputedStyle(strip).getPropertyValue('--cols'),
    density = Math.min(2, devicePixelRatio || 1),
    plots = new Map();
  canvas.width = Math.round(canvas.clientWidth * density);
  canvas.height = Math.round(canvas.clientHeight * density);
  // The note's field goes in first, so its neighbors take other colors.
  const own = Math.floor(cols / 3);
  plant(plots, T, { i: own, j: 0, kind: 'pivot', seed, crop: T.stage[canvas.dataset.stage] });
  const placed = { [own - 1]: 'wind', [own + 3]: 'cotton' };
  for (let i = 0; i < cols; i++) {
    const s = seed + i * 311 + 5;
    if (i !== own) plant(plots, T, { i, j: 0, kind: placed[i] || fieldKind(chance(s)), seed: s });
  }
  const g = canvas.getContext('2d'),
    c = canvas.width / cols;
  paint(g, {
    T,
    plots,
    cols,
    rows: 1,
    view: [0, 0, cols, canvas.height / c],
    box: [0, 0, canvas.width, canvas.height],
  });
  for (const { i, kind } of plots.values())
    if (kind === 'wind') {
      g.setTransform(c, 0, 0, c, i * c, 0);
      turbines(g, T, 0.9);
    }
}

let width = 0;
new ResizeObserver(() => {
  if (canvas.clientWidth !== width) {
    width = canvas.clientWidth;
    draw();
  }
}).observe(canvas);
document.addEventListener('themechange', draw);
