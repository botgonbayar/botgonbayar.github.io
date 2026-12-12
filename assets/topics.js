const topics = document.getElementById('topics');
const filters = [...topics.querySelectorAll('button')];
const entries = [...document.querySelectorAll('[data-topic]')];

function selectTopic(topic) {
  let count = 0;
  for (const entry of entries) {
    entry.hidden = topic !== 'All' && entry.dataset.topic !== topic;
    if (!entry.hidden) count++;
  }
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.textContent === topic));
  }
  document.getElementById('count').textContent = count + (count === 1 ? ' entry' : ' entries');
}
for (const button of filters) {
  button.addEventListener('click', () => selectTopic(button.textContent));
}
selectTopic('All');
topics.hidden = false;
