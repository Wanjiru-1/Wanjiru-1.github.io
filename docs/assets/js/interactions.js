// Animate each visible section once. The full page stays readable without JavaScript.
function revealPortfolioSections() {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches ||
      !('IntersectionObserver' in window)) return;

  const article = document.querySelector('article.md-typeset');
  if (!article || article.dataset.revealsReady) return;
  article.dataset.revealsReady = 'true';
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('section-enter');
      observer.unobserve(entry.target);
    }
  });

  const sections = article.querySelectorAll(
    'h1, h2, h3, .project-category, .grid.cards > ul > li, .field-guide, .contact-card'
  );
  sections.forEach(section => observer.observe(section));
}

if (typeof document$ !== 'undefined') {
  document$.subscribe(revealPortfolioSections);
} else if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', revealPortfolioSections);
} else {
  revealPortfolioSections();
}
