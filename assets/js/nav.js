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
  const { query, year, first, ccf } = form.elements;
  const count = library.querySelector('#paper-count');
  const feedback = library.querySelector('.filter-feedback');
  const empty = library.querySelector('.no-results');
  const figureToggle = library.querySelector('.figure-toggle');
  const params = new URLSearchParams(location.search);
  query.value = params.get('q') || '';
  if ([...year.options].some(option => option.value === params.get('year'))) {
    year.value = params.get('year');
  }
  first.checked = params.get('first') === '1';
  ccf.checked = params.get('ccf') === ccf.value;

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
    text: normalize(card.textContent)
  }));
  function filter() {
    const terms = normalize(query.value).split(' ');
    let matches = 0;
    for (const { card, text } of papers) {
      const visible = (!year.value || year.value === card.dataset.year) &&
        (!first.checked || card.dataset.rank === '1') &&
        (!ccf.checked || card.dataset.ccfGrade === ccf.value) &&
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
    empty.hidden = matches > 0;
    feedback.hidden = !query.value.trim() && !year.value && !first.checked && !ccf.checked;
  }

  function updateFilters() {
    const url = new URL(location.href);
    const filters = [
      ['q', query.value.trim()],
      ['year', year.value],
      ['first', first.checked ? '1' : ''],
      ['ccf', ccf.checked ? ccf.value : '']
    ];
    for (const [name, value] of filters) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    history.replaceState(null, '', url);
    filter();
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', updateFilters);
  feedback.querySelector('button').addEventListener('click', () => {
    form.reset();
    updateFilters();
    query.focus();
  });
  window.addEventListener('pageshow', filter);
  form.hidden = false;
  filter();
})();
