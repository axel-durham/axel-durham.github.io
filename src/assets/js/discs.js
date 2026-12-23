// The round field beside each note in a list.
import { pivot, rng, use } from './draw.js';
import { isNight } from './theme.js';

const SIZE = 720;
// What pivot() calls a crop: true is grown, 'young' is growing, false is bare ground.
export const CROP = { done: true, growing: 'young', idea: false };

function draw() {
  use(isNight());
  for (const canvas of document.querySelectorAll('canvas.disc')) {
    canvas.width = canvas.height = SIZE;
    pivot(
      canvas.getContext('2d'),
      SIZE / 2,
      SIZE / 2,
      SIZE / 2 - 2,
      rng(+canvas.dataset.field),
      CROP[canvas.dataset.stage],
    );
  }
}
draw();
document.addEventListener('themechange', draw);
