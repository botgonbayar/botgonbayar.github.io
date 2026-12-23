(() => {
  const group = document.getElementById('tracks');
  const buttons = group.querySelectorAll('button');
  const projects = document.querySelectorAll('#work > [data-track]');
  const count = document.getElementById('track-count');

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const track = button.dataset.filter;
      let visible = 0;
      for (const project of projects) {
        project.hidden = track !== 'all' && track !== project.dataset.track;
        if (!project.hidden) visible++;
      }
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      count.textContent = visible + ' projects shown';
    });
  }
  group.hidden = false;
})();
