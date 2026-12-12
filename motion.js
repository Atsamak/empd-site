const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!document.querySelector('.admin-page') && !reduceMotion) {
  const revealSelectors = [
    '.intro-grid > *',
    '.section-heading',
    '.image-card',
    '.publication-card',
    '.teacher-grid > *',
    '.global-inner > *',
    '.location-panel > *',
    '.page-hero .wrap > *',
    '.inner-main > .info-row',
    '.inner-main > .channel-section',
    '.channel-card',
    '.resource-links > a',
    '.inner-aside',
    '.home-publications-link',
    '.home-quicklinks-inner > a',
    '.home-news-block',
    '.home-section-title',
    '.home-featured-verse > *',
    '.home-category-card',
    '.home-transmission > *',
    '.home-sidebar > *',
    '.home-vision-band .wrap > *'
  ];

  const revealSelector = revealSelectors.join(',');
  let observer;

  const reveal = elements => {
    [...new Set(elements)].forEach((element, index) => {
      if (element.classList.contains('motion-reveal')) return;
      element.classList.add('motion-reveal');
      element.style.setProperty('--motion-delay', `${Math.min(index % 6, 5) * 75}ms`);
      if (observer) observer.observe(element);
      else element.classList.add('is-visible');
    });
  };

  reveal(document.querySelectorAll(revealSelector));

  const heroItems = document.querySelectorAll(
    '.hero-content > .eyebrow, .hero-content > h1, .hero-content > p, .hero-content > .actions, .hero-content > .hero-proof, .hero-seal, .page-hero .eyebrow, .page-hero h1, .page-hero p'
  );
  heroItems.forEach((element, index) => {
    element.classList.add('motion-hero-enter');
    element.style.setProperty('--hero-delay', `${index * 115}ms`);
  });

  root.classList.add('empd-motion-ready');

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
    reveal(document.querySelectorAll(revealSelector));
  } else {
    document.querySelectorAll('.motion-reveal').forEach(element => element.classList.add('is-visible'));
  }

  const dynamicLists = ['#home-publication-list', '#publication-list', '#managed-resource-list'];
  dynamicLists.forEach(selector => {
    const list = document.querySelector(selector);
    if (!list || !('MutationObserver' in window)) return;
    const listObserver = new MutationObserver(records => {
      const added = records.flatMap(record => [...record.addedNodes])
        .filter(node => node.nodeType === Node.ELEMENT_NODE)
        .flatMap(node => [
          ...(node.matches(revealSelector) ? [node] : []),
          ...node.querySelectorAll(revealSelector)
        ]);
      reveal(added);
    });
    listObserver.observe(list, { childList: true, subtree: true });
  });

  const progress = document.createElement('div');
  progress.className = 'page-scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  const header = document.querySelector('.header');
  let framePending = false;
  const updateScrollEffects = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
    framePending = false;
  };

  window.addEventListener('scroll', () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateScrollEffects);
  }, { passive: true });
  window.addEventListener('resize', updateScrollEffects, { passive: true });
  updateScrollEffects();
}
