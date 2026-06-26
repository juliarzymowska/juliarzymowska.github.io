import { matrixTransition } from './matrix-transition.js';

// Toggle theme button
const saved = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initial = saved ?? (prefersDark ? "dark" : "light");

document.documentElement.dataset.theme = initial;

const themeBtn = document.getElementById("theme-toggle");

function updateButtonLabel(theme) {
  themeBtn.textContent = theme === "dark" ? "[ LIGHT ]" : "[ DARK ]";
}
updateButtonLabel(initial);

themeBtn.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
  updateButtonLabel(next);
  readColors(); // refresh when theme changes
});

// ASCII HERO
// To loop it forever we call requestAnimationFrame(draw) at the end of draw().
// Browser refreshes at 60fps, so draw() is called 60 times per second. Each call draws a new frame.

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("hero-canvas");
const ctx = canvas.getContext("2d"); //2d canvas

const RAMP = " .,:;i1tfLCG08@";
const SCRAMBLE = " ".split(""); // empty string

// grid
let cols, rows, cellW, cellH;
let cellThreshold = []; // [row][col]

let colors = {}; // for appropriate color theme

// read color theme for colors
function readColors() {
  const s = getComputedStyle(document.documentElement);
  colors.muted = s.getPropertyValue("--muted").trim();
  colors.accentDim = s.getPropertyValue("--accent-dim").trim();
  colors.accent = s.getPropertyValue("--accent").trim();
  colors.text = s.getPropertyValue("--text").trim();
}

// for coloring animation
function colorForBrightness(b) {
  if (b < 0.25) return colors.muted;
  if (b < 0.5) return colors.accentDim;
  if (b < 0.75) return colors.accent;
  return colors.text;
}

// mouse
let mouse = { x: -9999, y: -9999 };

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});
canvas.addEventListener("mouseleave", () => {
  mouse.x = mouse.y = -9999;
});

// canvas sizing
function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2); // screen pixel density (cap at 2 for performance)
  canvas.width = canvas.clientWidth * dpr; // buffer width in real pixels
  canvas.height = canvas.clientHeight * dpr; // buffer height in real pixels
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // scale x, skew x, skew y, scale y, translate x, translate y
}

function buildGrid() {
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;

  // minimum 7px so chars are readable.
  cellW = Math.max(Math.floor(W / 120), 7);
  cellH = Math.round(cellW * 1.65); // monospace cells are taller than wide

  cols = Math.floor(W / cellW);
  rows = Math.floor(H / cellH);

  ctx.font = `${cellH - 1}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "top";

  // each cell gets a random reveal threshold (0–1).
  // when the global reveal value passes a cell's threshold, that cell
  // switches from scramble char to RAMP chars
  cellThreshold = [];
  for (let r = 0; r < rows; r++) {
    cellThreshold[r] = [];
    for (let c = 0; c < cols; c++) {
      cellThreshold[r][c] = Math.random(); // uniform, 0.0 – 1.0
    }
  }
}

// loop start
let startTime = null;

function draw(timestamp) {
  // requestAnimationFrame passes the current clock time in milliseconds.
  if (!startTime) startTime = timestamp;
  const elapsed = (timestamp - startTime) / 1000; // ms → seconds

  // if the user wants reduced motion, skip straight to 1 (static final frame).
  const reveal = REDUCED ? 1 : Math.min(elapsed / 3, 1);

  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = elapsed;
      const w1 = Math.sin(c * 0.15 + r * 0.04 + t * 1.4);
      const w2 = Math.sin(c * 0.09 - r * 0.03 + t * 0.8);

      // both waves are in [-1, 1], so their average is also in [-1, 1]
      // (sum + 2) / 4 normalises that to [0, 1]
      const sineNorm = (w1 + w2 + 2) / 4;

      // sine as a brightness value (0 = dark, 1 = bright)
      const fieldBrightness = sineNorm;

      if (fieldBrightness < 0.1) continue; // too dark — skip

      // cursor blank effect
      const px = c * cellW;
      const py = r * cellH;
      const dx = px - mouse.x;
      const dy = py - mouse.y;
      const disturbed = dx * dx + dy * dy < 50 * 50; // radius 50px

      // reveal threshold for this cell
      const resolved = reveal >= cellThreshold[r][c];

      let ch;
      if (!disturbed && resolved) {
        // pick a character based on brightness.
        // low brightness -> early in RAMP (sparse '.', ',')
        // high brightness -> late in RAMP (dense 'G', '@')
        const idx = Math.min(
          Math.floor(fieldBrightness * RAMP.length),
          RAMP.length - 1,
        );
        ch = RAMP[idx];
        if (ch === " ") continue; // darkest ramp entry = invisible, skip
      } else {
        ch = SCRAMBLE[0];
      }

      ctx.fillStyle = disturbed
        ? colors.accent
        : colorForBrightness(fieldBrightness);
      ctx.fillText(ch, px, py);
    }
  }

  requestAnimationFrame(draw);
}

// initialization
function init() {
  readColors();
  sizeCanvas();
  buildGrid();
}

window.addEventListener("resize", () => {
  startTime = null; // reset so the reveal replays on resize
  init();
});

// wait for fonts to load before drawing, so no flash of unstyled text
document.fonts.ready.then(() => {
  init();
  requestAnimationFrame(draw);
});

// CMATRIX transition on internal navigation
if (!REDUCED) {
  document.querySelectorAll('.nav-links a[href^="#"], .scroll-cue[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      // Scroll happens under the overlay, revealed when it fades out
      matrixTransition(() => target.scrollIntoView({ behavior: 'instant' }));
    });
  });
}
