const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const landing = document.querySelector('.landing');

if (landing && 'IntersectionObserver' in window) {
  // Only animate elements previously seen outside the viewport. The first
  // screen, including a restored scroll position, stays immediately visible.
  const offscreen = new WeakSet();
  const groups = '.card-grid, #diagnostic, #about';
  const observer = new IntersectionObserver(entries => {
    // Only siblings arriving in the same batch share a stagger.
    const counts = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        offscreen.add(target);
        continue;
      }

      observer.unobserve(target);
      if (preference.matches || !offscreen.has(target) ||
          target.closest('section:target') || target.matches(':focus-within')) {
        continue;
      }

      const parent = target.parentElement;
      if (parent.matches(groups)) {
        const index = counts.get(parent) ?? 0;
        if (index) target.style.setProperty('--reveal-index', index);
        counts.set(parent, index + 1);
      }
      target.classList.add('is-entering');
    }
  });

  landing.querySelectorAll(`
    main > section > .index,
    main > section > h2,
    main > section > p:not(.index),
    .card-grid > article,
    #diagnostic > *,
    #about > *,
    #explore > .heading,
    #featured,
    .faq > div,
    .closing,
    footer
  `).forEach(element => observer.observe(element));

  function clearEntry(element) {
    element.classList.remove('is-entering');
    element.style.removeProperty('--reveal-index');
  }
  function onFinish(event) {
    if (event.animationName === 'landing-enter') clearEntry(event.target);
  }
  landing.addEventListener('animationend', onFinish);
  landing.addEventListener('animationcancel', onFinish);

  // Keep tracking what has been seen so changing the OS preference needs no reload.
  preference.addEventListener('change', () => {
    if (preference.matches) landing.querySelectorAll('.is-entering').forEach(clearEntry);
  });
}
