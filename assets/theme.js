(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  let button;

  function apply() {
    const dark = choice ? choice === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = dark ? '#0a0e17' : '#f7f8f6';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }

  // Restore the shared preference on navigation, including back/forward cache restores.
  function sync() {
    try {
      const saved = localStorage.getItem('theme');
      choice = saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
      // Storage may be unavailable. Keep the choice for this page.
    }
    apply();
  }

  sync();
  system.addEventListener('change', apply);
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', (event) => {
    if (event.key === 'theme' || event.key === null) sync();
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('themeToggle');
    apply();
    button.innerHTML = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor"
            stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="moon" d="M21 13a9 9 0 0 1-10-10A9 9 0 1 0 21 13Z" />
            <g class="sun">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
            </g>
          </svg>`;
    button.hidden = false;
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply();
      try {
        localStorage.setItem('theme', choice);
      } catch {
        // The switch still works without persistent storage.
      }
    });
  });
})();
