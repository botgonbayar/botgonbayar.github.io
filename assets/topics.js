(() => {
  const group = document.getElementById('topics');
  const buttons = [...group.querySelectorAll('[data-topic-filter]')];
  const entries = [...document.querySelectorAll('.archive [data-topic]')];
  const count = document.getElementById('count');

  function filterNotes() {
    const selected =
      buttons.find((button) => button.dataset.topicFilter === location.hash.slice(1)) || buttons[0];
    const topic = selected.dataset.topicFilter;
    let total = 0;
    for (const entry of entries) {
      entry.hidden = topic !== 'all' && entry.dataset.topic !== topic;
      if (!entry.hidden) total++;
    }
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
    count.textContent = total + (total === 1 ? ' note' : ' notes');
  }

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const topic = button.dataset.topicFilter;
      const hash = topic === 'all' ? '' : '#' + topic;
      if (hash !== location.hash) {
        history.pushState(null, '', location.pathname + location.search + hash);
        filterNotes();
      }
    }),
  );
  addEventListener('hashchange', filterNotes);
  addEventListener('pageshow', filterNotes);
  filterNotes();
  group.hidden = false;
})();
