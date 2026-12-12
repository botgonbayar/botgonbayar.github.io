import { front, back, printBadge } from './pass';
import { check, names, titles, info, actions, roles, history, type Stage } from './policy';
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const stage = $('#stage'),
  viewport = $('#viewport'),
  dialog = $<HTMLDialogElement>('#lab'),
  fallback = $<HTMLCanvasElement>('#fallback');
const mode = $<HTMLSelectElement>('#mode'),
  rows = $('#resources'),
  steps = Array.from(document.querySelectorAll<HTMLButtonElement>('.steps button'));
let n: Stage = 0,
  index = 1,
  flipped = false,
  checked = false,
  events = [history[0]],
  render: ((b: boolean) => void) | undefined;
function showBadge() {
  const standalone = !dialog.open;
  const current = standalone ? 0 : n;
  const { reason, verdict } = check(current, index);
  printBadge(
    roles[current],
    current === 3,
    standalone
      ? [
          'Identity lab',
          'Secora',
          'Join Maya on her first day, transfer her to Finance and check for leftover access.',
        ]
      : [names[index], verdict, reason],
  );
  const face = flipped ? back : front;
  fallback.getContext('2d')!.drawImage(face, 0, 0);
  $('#flip').textContent = flipped ? 'Show ID ⟳' : 'Flip pass ⟳';
  viewport.setAttribute('role', 'img');
  viewport.setAttribute(
    'aria-label',
    flipped
      ? standalone
        ? 'Secora access review. Follow Maya from hire to departure.'
        : names[index] + '. ' + verdict + '. ' + reason
      : 'Fictional staff pass for Maya Chen, ' + roles[current],
  );
  render?.(flipped);
}
function toggle() {
  flipped = !flipped;
  if (dialog.open && flipped) test(index);
  else showBadge();
}
function fallbackMode() {
  viewport.classList.remove('ready');
  $('#drag').textContent = 'Simulated ID';
  render = undefined;
  showBadge();
}
$('#flip').onclick = toggle;
fallback.onclick = toggle;
$('#launch').onclick = () => {
  $('#labSlot').append(stage);
  dialog.showModal();
  dialog.scrollTop = 0;
  flipped = false;
  paint();
};
dialog.onclose = () => {
  $('#homeSlot').append(stage);
  flipped = false;
  showBadge();
};
function test(i: number) {
  index = i;
  flipped = checked = true;
  const q = check(n, i);
  events = events.slice(-14);
  events.push(names[i] + ' → ' + q.verdict + (q.unexpected ? ' (unexpected)' : ''));
  paint();
}
function paint() {
  steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === [0, 1, 1, 2][n])));
  $('#day').textContent = [
    'Day 01 / New hire',
    'Day 90 / Transfer',
    'Day 90 / Review',
    'Day 180 / Departure',
  ][n];
  $('#headline').textContent = titles[n];
  $('#story').textContent = info[n];
  $('#action span').textContent = actions[n];
  const active = document.activeElement as HTMLElement;
  const key = active?.dataset.resource;
  rows.replaceChildren();
  for (const i of mode.value === '0' ? [0, 1, 2] : [3, 4, 5, 6]) {
    const row = document.createElement('div');
    row.className = 'resource';
    row.textContent = names[i];
    const status = document.createElement('span'),
      btn = document.createElement('button');
    const q = check(n, i);
    status.className = q.unexpected ? 'unexpected' : q.allowed ? 'allowed' : 'denied';
    status.textContent = q.unexpected ? 'Unexpected' : q.verdict;
    btn.type = 'button';
    btn.textContent = i < 3 ? 'Test' : 'Scan';
    btn.dataset.resource = String(i);
    btn.setAttribute('aria-label', btn.textContent + ' ' + names[i]);
    btn.setAttribute('aria-pressed', String(checked && i === index));
    btn.onclick = () => test(i);
    row.append(status, btn);
    rows.append(row);
    if (key === String(i)) btn.focus({ preventScroll: true });
  }
  const result = check(n, index);
  $('#decision').textContent = checked
    ? names[index] + ' · ' + result.verdict + '. ' + result.reason
    : mode.value === '0'
      ? 'Test an app to see what grants or blocks access.'
      : 'Scan Maya’s badge to test a door.';
  $('#decision').classList.toggle('warn', checked && result.unexpected);
  const log = $('#log ol');
  log.replaceChildren();
  for (const msg of events.slice(-15).reverse()) {
    const li = document.createElement('li');
    li.textContent = msg;
    log.append(li);
  }
  showBadge();
}
function go(to: Stage, advance = false) {
  const previous = n;
  n = to;
  if (!advance || n === 0) events = history.slice(0, n + 1);
  else events.push(history[n]);
  mode.value = '0';
  index = 1;
  flipped = checked = false;
  if (n === 2 && previous === 1) test(1);
  else paint();
}
mode.onchange = () => {
  checked = flipped = false;
  index = mode.value === '0' ? 1 : 3;
  paint();
};
steps.forEach((b, i) => (b.onclick = () => go(([0, 1, 3] as Stage[])[i])));
$('#action').onclick = () => go(((n + 1) % 4) as Stage, true);
showBadge();
// Keep the canvas pass interactive while the optional 3D renderer loads.
async function enhance() {
  try {
    const { mount } = await import('./scene');
    render = await mount(viewport, toggle, fallbackMode);
    $('#drag').textContent = 'Drag to swing';
    showBadge();
  } catch {
    fallbackMode();
  }
}
if (
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !(navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData
) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void enhance();
      }
    },
    { rootMargin: '100px' },
  );
  observer.observe(viewport);
}
if (location.hash === '#secora') $('#launch').click();
