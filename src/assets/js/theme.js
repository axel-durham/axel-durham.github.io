// Day and night. Anything that draws with the palette listens for `themechange`.
// The site follows the system. Pressing the button overrides it, but only until the system next switches,
// so a choice is saved together with what the system was set to: "day while night".
const root = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');
const system = () => (dark.matches ? 'night' : 'day');
export const isNight = () => root.dataset.theme === 'night';

const button = document.querySelector('[data-theme-toggle]');
const label = () => (button.textContent = isNight() ? 'Day' : 'Night');

function set(theme) {
  if (root.dataset.theme === theme) return;
  root.dataset.theme = theme;
  label();
  document.dispatchEvent(new Event('themechange'));
}

function remember(theme) {
  try {
    localStorage.removeItem('theme'); // the old way, which never expired
    if (theme === system()) localStorage.removeItem('theme-choice');
    else localStorage.setItem('theme-choice', `${theme} while ${system()}`);
  } catch {
    /* private window: the choice lasts for this page */
  }
}

label();
button.hidden = false;
button.addEventListener('click', () => {
  const next = isNight() ? 'day' : 'night';
  remember(next);
  set(next);
});
dark.addEventListener('change', () => {
  remember(system());
  set(system());
});
