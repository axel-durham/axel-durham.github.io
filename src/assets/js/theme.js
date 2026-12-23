// Day and night. Anything that draws with the palette listens for `themechange`.
const root = document.documentElement;
export const isNight = () => root.dataset.theme === 'night';

const button = document.querySelector('[data-theme-toggle]');
const label = () => (button.textContent = isNight() ? 'Day' : 'Night');

function set(theme) {
  root.dataset.theme = theme;
  label();
  document.dispatchEvent(new Event('themechange'));
}

label();
button.hidden = false;
button.addEventListener('click', () => {
  const next = isNight() ? 'day' : 'night';
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* private window: the choice lasts for this page */
  }
  set(next);
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved;
  try {
    saved = localStorage.getItem('theme');
  } catch {
    /* as above */
  }
  if (!saved) set(e.matches ? 'night' : 'day');
});
