import { initTheme } from './theme.js';
import { initHero, readColors } from './hero.js';
import { initNav } from './nav.js';

initTheme(readColors);
initHero();
initNav();
