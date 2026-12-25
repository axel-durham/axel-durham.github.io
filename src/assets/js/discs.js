// The round field beside each note in a list.
import { paint, plant, theme } from './land.js';
import { isNight } from './theme.js';

const RIM = 0.038; // the ground around a field, in tiles

function draw() {
  const T = theme(isNight());
  for (const canvas of document.querySelectorAll('canvas.disc')) {
    const size = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1)),
      plots = new Map(),
      seed = +canvas.dataset.field;
    plant(plots, T, { i: 0, j: 0, kind: 'pivot', seed, crop: T.stage[canvas.dataset.stage] });
    canvas.width = canvas.height = size;
    const g = canvas.getContext('2d');
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2 - 1, 0, 7);
    g.clip();
    const view = [RIM, RIM, 1 - 2 * RIM, 1 - 2 * RIM];
    paint(g, { T, plots, cols: 1, rows: 1, view, box: [0, 0, size, size] });
  }
}
draw();
document.addEventListener('themechange', draw);
