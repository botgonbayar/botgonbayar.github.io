const chapters = Array.from(document.querySelectorAll('aside.toc a[href^="#"]'));
const sections = chapters.map((link) => document.getElementById(link.hash.slice(1)));
const topLink = document.createElement('a');
topLink.href = '#start';
topLink.className = 'return';
topLink.textContent = '↑ Back to start';
document.querySelector('aside.toc').append(topLink);
const progress = document.querySelector('#progress');
function updateReadingPosition() {
  const current = sections.findLastIndex(
    (section) => section && section.getBoundingClientRect().top < innerHeight * 0.3,
  );
  chapters.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (progress)
    progress.style.width =
      (100 * scrollY) / Math.max(1, document.documentElement.scrollHeight - innerHeight) + '%';
}
addEventListener('scroll', updateReadingPosition, { passive: true });
addEventListener('resize', updateReadingPosition);
updateReadingPosition();
const menu = document.querySelector('details.toc-mobile');
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.open = false;
});
