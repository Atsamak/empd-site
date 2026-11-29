const SERIES_TITLE = 'COMMENT VAINCRE LE MENSONGE ?';
const SERIES_CARD_SELECTOR = '#publication-list .publication-card';

function appendHighlightedReferences(target, value) {
  const pattern = /(Proverbes\s+6:16-19|Apocalypse\s+22:15|Genèse\s+3\s*:\s*23-24|Genèse\s+3\s*:\s*1-8|Jean\s+8\s*:\s*44|Jean\s+16\s*:\s*13)/gi;
  let cursor = 0;
  let match;
  while ((match = pattern.exec(value))) {
    target.append(document.createTextNode(value.slice(cursor, match.index)));
    const reference = document.createElement('strong');
    reference.className = 'mensonge-ticker-reference';
    reference.textContent = match[0];
    target.append(reference);
    cursor = pattern.lastIndex;
  }
  target.append(document.createTextNode(value.slice(cursor)));
}

function getSeriesNumber(card) {
  const title = card.querySelector('h3')?.textContent.trim() || '';
  const match = title.match(/—\s*(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function createSeriesItem(card) {
  const article = document.createElement('article');
  article.className = 'mensonge-series-item';
  const paragraph = document.createElement('p');
  const body = card.querySelector('.publication-content > p')?.textContent.trim() || '';
  appendHighlightedReferences(paragraph, body);
  article.append(paragraph);
  return article;
}

function buildMensongeSeriesTicker() {
  if (location.pathname !== '/publications.html') return;
  if (document.querySelector('#mensonge-series-ticker')) return;

  const list = document.querySelector('#publication-list');
  const host = document.querySelector('.inner-main');
  if (!list || !host) return;

  const cards = [...list.querySelectorAll('.publication-card')]
    .filter(card => (card.querySelector('h3')?.textContent.trim() || '').startsWith(SERIES_TITLE))
    .sort((a, b) => getSeriesNumber(a) - getSeriesNumber(b));

  if (!cards.length) return;

  const section = document.createElement('section');
  section.id = 'mensonge-series-ticker';
  section.className = 'mensonge-series-panel';

  const heading = document.createElement('div');
  heading.className = 'mensonge-series-heading';

  const title = document.createElement('h2');
  title.textContent = SERIES_TITLE;

  const toggle = document.createElement('button');
  toggle.className = 'mensonge-series-toggle';
  toggle.type = 'button';
  toggle.textContent = 'Pause';
  toggle.setAttribute('aria-pressed', 'false');
  toggle.setAttribute('aria-label', 'Mettre le défilement en pause');

  heading.append(title, toggle);

  const viewport = document.createElement('div');
  viewport.className = 'mensonge-series-viewport';
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label', 'Enseignements défilants : COMMENT VAINCRE LE MENSONGE ?');

  const track = document.createElement('div');
  track.className = 'mensonge-series-track';

  const items = cards.map(createSeriesItem);
  const totalCharacters = items.reduce((total, item) => total + item.textContent.length, 0);
  const duration = Math.max(180, Math.round(totalCharacters / 20));
  track.style.setProperty('--mensonge-scroll-duration', duration + 's');

  items.forEach(item => track.append(item));
  items.forEach(item => {
    const duplicate = item.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    track.append(duplicate);
  });

  viewport.append(track);
  section.append(heading, viewport);
  host.prepend(section);

  toggle.addEventListener('click', () => {
    const paused = viewport.classList.toggle('is-paused');
    toggle.textContent = paused ? 'Reprendre' : 'Pause';
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Reprendre le défilement' : 'Mettre le défilement en pause');
  });

  cards.forEach(card => card.remove());
  const publicationsSection = document.querySelector('#cms-publications');
  if (publicationsSection && !list.querySelector('.publication-card')) {
    publicationsSection.hidden = true;
  }
}

buildMensongeSeriesTicker();

const seriesObserver = new MutationObserver(() => buildMensongeSeriesTicker());
seriesObserver.observe(document.documentElement, { childList: true, subtree: true });
