// The round field beside each note in a list.
import { paint, plant, theme } from './land.js';
import { isNight } from './theme.js';

const SIZE = 720;
const RIM = 0.038; // the ground around a field, in tiles

function draw() {
  const T = theme(isNight());
  for (const canvas of document.querySelectorAll('canvas.disc')) {
    const plots = new Map(),
      seed = +canvas.dataset.field;
    plant(plots, T, { i: 0, j: 0, kind: 'pivot', seed, crop: T.stage[canvas.dataset.stage] });
    canvas.width = canvas.height = SIZE;
    const g = canvas.getContext('2d');
    g.beginPath();
    g.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 1, 0, 7);
    g.clip();
    const view = [RIM, RIM, 1 - 2 * RIM, 1 - 2 * RIM];
    paint(g, { T, plots, cols: 1, rows: 1, view, box: [0, 0, SIZE, SIZE] });
  }
}
draw();
document.addEventListener('themechange', draw);
