(() => {
  const section = document.querySelector('#kc7');
  const panel = section.querySelector('.cheer');
  const movie = panel.querySelector('video');
  const card = section.querySelector('.clay');
  const button = section.querySelector('#celebrate');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let replay = button.textContent;
  let timer;

  function close() {
    clearTimeout(timer);
    movie.pause();
    panel.hidden = true;
    card.inert = false;
    button.textContent = replay;
  }

  function celebrate() {
    if (card.classList.contains('playing')) card.querySelector('button').click();
    card.inert = true;
    panel.hidden = false;
    button.textContent = 'Close celebration';
    movie.hidden = reduced.matches;
    if (!movie.hidden) {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'night' : 'day';
      movie.src = '/assets/cheer-' + theme + '.mp4';
      movie.play().catch(() => { movie.hidden = true; });
    }
    timer = setTimeout(close, 4600);
  }

  button.addEventListener('click', () => panel.hidden ? celebrate() : close());
  panel.querySelector('button').addEventListener('click', () => { close(); button.focus(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.querySelector('#themeToggle').addEventListener('click', close);
  reduced.addEventListener('change', close);

  // Keep the rendered snapshot if the new file is incomplete or unavailable.
  function apply(stats) {
    const { at, rank, level, questions, points, cases, badges, streak, hours } = stats;
    if (![rank, level, questions, points, cases, badges, streak].every(n =>
      Number.isSafeInteger(n) && n >= 0 && n < 1e9)) return;
    if (!rank || !level || !Number.isFinite(hours) || hours < 0 ||
        !Number.isSafeInteger(at) || at < 1798198487785 || at > Date.now() + 86400000) return;
    const format = n => n.toLocaleString('en-US');
    const values = {
      rank: '#' + format(rank), level, points: format(points), cases, badges,
      questions: questions >= 1000 ? Math.floor(questions / 1000) + 'K+' : format(questions),
      streak: streak + (streak === 1 ? ' day' : ' days'), hours: format(hours) + ' h'
    };
    document.querySelectorAll('[data-stat]').forEach(el => { el.textContent = values[el.dataset.stat]; });
    const date = new Date(at).toLocaleDateString('en-US', {
      timeZone: 'America/Denver', month: 'short', day: 'numeric', year: 'numeric'
    });
    const stamp = section.querySelector('#sync-time');
    if (rank !== 544 || at !== 1798198487785) stamp.textContent = 'KC7 snapshot · ' + date;
    section.querySelector('#distance').textContent = rank <= 500 ? '★ Top 500 reached'
      : format(rank - 500) + (rank === 501 ? ' place' : ' places') + ' to the Top 500';
    if (rank > 500) return;
    replay = 'Replay celebration ▷';
    if (panel.hidden) button.textContent = replay;
    if (reduced.matches) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (panel.hidden && !card.classList.contains('playing')) celebrate();
    }, { threshold: 0.6 });
    observer.observe(card);
  }

  fetch('/assets/kc7.json', { cache: 'no-cache' })
    .then(response => response.ok ? response.json() : null)
    .then(stats => { if (stats) apply(stats); })
    .catch(() => {});
})();
