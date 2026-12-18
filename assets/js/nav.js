(() => {
  const navigation = document.querySelector('nav[aria-label="Main"]');
  const links = [...navigation.querySelectorAll('[data-section]')];
  const sections = links.map(link => document.getElementById(link.dataset.section));
  const library = document.querySelector('.library');

  if (!library) {
    const setCurrent = id => {
      for (const link of links) {
        if (link.dataset.section === id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };

    // A short page can show several sections at once. Prefer the requested one.
    function highlight() {
      const top = navigation.getBoundingClientRect().bottom;
      const target = sections.find(section => '#' + section.id === location.hash);
      if (target && target.getBoundingClientRect().top >= top - 4 &&
          target.getBoundingClientRect().top < window.innerHeight) {
        setCurrent(target.id);
        return;
      }
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        setCurrent(sections[sections.length - 1].id);
        return;
      }
      const visible = sections.filter(section => section.getBoundingClientRect().top <= top + 64);
      setCurrent((visible.pop() || sections[0]).id);
    }

    window.addEventListener('hashchange', () => {
      if (location.hash === '#publications') location.replace(document.querySelector('.library-link').href);
      else highlight();
    });
    window.addEventListener('scroll', highlight, { passive: true });
    window.addEventListener('resize', highlight);
    highlight();
    return;
  }

  const form = library.querySelector('.paper-filters');
  const { query, all, first, ccf } = form.elements;
  const count = library.querySelector('#paper-count');
  const feedback = library.querySelector('.filter-feedback');
  const figureToggle = library.querySelector('.figure-toggle');
  const params = new URLSearchParams(location.search);
  query.value = params.get('q') || '';
  // Keep the year in older links visible and editable in the search box.
  const oldYear = params.get('year');
  if (oldYear && document.getElementById('year-' + oldYear) && !query.value.includes(oldYear)) {
    query.value = (query.value + ' ' + oldYear).trim();
  }
  let firstOnly = params.get('first') === '1';
  let ccfOnly = params.get('ccf') === ccf.value;

  function showFigures(visible) {
    library.classList.toggle('without-figures', !visible);
    figureToggle.textContent = visible ? 'Hide figures' : 'Show figures';
  }

  showFigures(!window.matchMedia('(max-width: 600px)').matches);
  figureToggle.hidden = false;
  figureToggle.addEventListener('click', () => showFigures(library.classList.contains('without-figures')));

  const normalize = value => value.toLowerCase().replace(/\s+/g, ' ').trim();
  const yearGroups = library.querySelectorAll('.paper-year');
  const papers = [...library.querySelectorAll('.paper-card')].map(card => ({
    card,
    isFirst: card.dataset.rank === '1',
    isCcfA: card.dataset.ccfGrade === ccf.value,
    text: normalize(card.textContent)
  }));

  // The buttons show archive totals. The heading reports the current matches.
  all.querySelector('span').textContent = papers.length;
  first.querySelector('span').textContent = papers.filter(paper => paper.isFirst).length;
  ccf.querySelector('span').textContent = papers.filter(paper => paper.isCcfA).length;

  function filter() {
    const search = normalize(query.value);
    const terms = search.split(' ');
    all.setAttribute('aria-pressed', !search && !firstOnly && !ccfOnly);
    first.setAttribute('aria-pressed', firstOnly);
    ccf.setAttribute('aria-pressed', ccfOnly);
    let matches = 0;
    for (const { card, text, isFirst, isCcfA } of papers) {
      const visible = (!firstOnly || isFirst) && (!ccfOnly || isCcfA) &&
        terms.every(term => text.includes(term));
      card.hidden = !visible;
      if (visible) matches++;
    }
    for (const group of yearGroups) {
      group.hidden = !group.querySelector('.paper-card:not([hidden])');
    }
    count.textContent = matches === papers.length
      ? matches + (matches === 1 ? ' paper' : ' papers')
      : matches + ' of ' + papers.length;
    feedback.hidden = matches > 0;
  }

  function updateFilters() {
    const url = new URL(location.href);
    url.searchParams.delete('year');
    const filters = [
      ['q', query.value.trim()],
      ['first', firstOnly ? '1' : ''],
      ['ccf', ccfOnly ? ccf.value : '']
    ];
    for (const [name, value] of filters) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    history.replaceState(null, '', url);
    filter();
  }

  function clearFilters() {
    form.reset();
    firstOnly = false;
    ccfOnly = false;
    updateFilters();
  }

  form.addEventListener('submit', event => event.preventDefault());
  query.addEventListener('input', updateFilters);
  first.addEventListener('click', () => {
    firstOnly = !firstOnly;
    updateFilters();
  });
  ccf.addEventListener('click', () => {
    ccfOnly = !ccfOnly;
    updateFilters();
  });
  all.addEventListener('click', clearFilters);
  feedback.querySelector('button').addEventListener('click', () => {
    clearFilters();
    query.focus();
  });
  window.addEventListener('pageshow', filter);
  filter();
  form.hidden = false;
})();
