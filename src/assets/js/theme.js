// Day and night. Anything that draws with the palette listens for `themechange` and redraws at once. If part of that has
// to wait, it adds a promise to `event.detail`, and the page holds its old look until everything is ready.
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
  const redraw = () => {
    root.dataset.theme = theme;
    label();
    const waiting = [];
    document.dispatchEvent(new CustomEvent('themechange', { detail: waiting }));
    return Promise.all(waiting);
  };
  if (!document.startViewTransition) return void redraw();
  const fade = document.startViewTransition(redraw);
  fade.ready.catch(() => {}); // the tab is hidden, so there is nothing to fade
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
