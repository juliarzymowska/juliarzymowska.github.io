import { matrixTransition } from './matrix-transition.js';

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initNav() {
  if (REDUCED) return;

  document.querySelectorAll('.nav-links a[href^="#"], .scroll-cue[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      matrixTransition(() => target.scrollIntoView({ behavior: 'instant' }));
    });
  });
}
