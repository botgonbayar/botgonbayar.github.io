(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  let hover;

  function stop() {
    clearTimeout(hover);
    if (!active) return;
    const { card, video, button, label } = active;
    active = null;
    video.pause();
    card.classList.remove('playing');
    button.setAttribute('aria-label', label);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.target === active?.card) stop();
    }
  });

  for (const card of document.querySelectorAll('.clay')) {
    const video = card.querySelector('video');
    const button = card.querySelector('button');
    const label = button.getAttribute('aria-label');
    if (!video.canPlayType('video/mp4')) continue;
    button.hidden = false;
    observer.observe(card);

    async function play() {
      stop();
      if (document.hidden || !card.clientWidth) return;
      const state = active = { card, video, button, label };
      const night = document.documentElement.dataset.theme === 'dark';
      const src = '/assets/crew/' + card.dataset.scene + (night ? '-night' : '') + '.mp4';
      if (video.getAttribute('src') !== src) video.src = src;
      video.currentTime = 0;
      try {
        await video.play();
        if (active !== state) return;
        card.classList.add('playing');
        button.setAttribute('aria-label', 'Stop animation');
      } catch {
        if (active === state) stop();
      }
    }

    video.addEventListener('ended', () => {
      if (active?.card === card) stop();
    });
    button.addEventListener('pointerenter', event => {
      if (reduced.matches || event.pointerType !== 'mouse' || active?.card === card) return;
      const rect = button.getBoundingClientRect();
      if (event.clientX > rect.right - 44 && event.clientY > rect.bottom - 44) return;
      hover = setTimeout(play, 160);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hover));
    button.addEventListener('click', () => active?.card === card ? stop() : play());
  }

  new MutationObserver(stop).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  reduced.addEventListener('change', stop);
  document.getElementById('tracks').addEventListener('click', stop);
  document.addEventListener('visibilitychange', stop);
  window.addEventListener('pagehide', stop);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
})();
