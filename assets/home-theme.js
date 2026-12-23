(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  let button;

  function apply() {
    const dark = choice ? choice === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }

  // Read the same preference as the articles, including after navigating back.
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
  window.addEventListener('storage', sync);
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('themeToggle');
    apply();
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
