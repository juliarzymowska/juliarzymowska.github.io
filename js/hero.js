const RAMP     = " .,:;i1tfLCG08@";
const SCRAMBLE = " ".split("");
const REDUCED  = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("hero-canvas");
const ctx    = canvas.getContext("2d");

let cols, rows, cellW, cellH;
let cellThreshold = [];
let colors    = {};
let mouse     = { x: -9999, y: -9999 };
let startTime = null;

export function readColors() {
  const s = getComputedStyle(document.documentElement);
  colors.muted     = s.getPropertyValue("--muted").trim();
  colors.accentDim = s.getPropertyValue("--accent-dim").trim();
  colors.accent    = s.getPropertyValue("--accent").trim();
  colors.text      = s.getPropertyValue("--text").trim();
}

function colorForBrightness(b) {
  if (b < 0.25) return colors.muted;
  if (b < 0.5)  return colors.accentDim;
  if (b < 0.75) return colors.accent;
  return colors.text;
}

function sizeCanvas() {
  const dpr   = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width  = canvas.clientWidth  * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function buildGrid() {
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;

  cellW = Math.max(Math.floor(W / 120), 7);
  cellH = Math.round(cellW * 1.65);

  cols = Math.floor(W / cellW);
  rows = Math.floor(H / cellH);

  ctx.font          = `${cellH - 1}px "JetBrains Mono", monospace`;
  ctx.textBaseline  = "top";

  cellThreshold = [];
  for (let r = 0; r < rows; r++) {
    cellThreshold[r] = [];
    for (let c = 0; c < cols; c++) {
      cellThreshold[r][c] = Math.random();
    }
  }
}

function draw(timestamp) {
  if (!startTime) startTime = timestamp;
  const elapsed = (timestamp - startTime) / 1000;
  const reveal  = REDUCED ? 1 : Math.min(elapsed / 3, 1);

  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t  = elapsed;
      const w1 = Math.sin(c * 0.15 + r * 0.04 + t * 1.4);
      const w2 = Math.sin(c * 0.09 - r * 0.03 + t * 0.8);

      const sineNorm       = (w1 + w2 + 2) / 4;
      const fieldBrightness = sineNorm;

      if (fieldBrightness < 0.1) continue;

      const px = c * cellW;
      const py = r * cellH;
      const dx = px - mouse.x;
      const dy = py - mouse.y;
      const disturbed = dx * dx + dy * dy < 50 * 50;
      const resolved  = reveal >= cellThreshold[r][c];

      let ch;
      if (!disturbed && resolved) {
        const idx = Math.min(Math.floor(fieldBrightness * RAMP.length), RAMP.length - 1);
        ch = RAMP[idx];
        if (ch === " ") continue;
      } else {
        ch = SCRAMBLE[0];
      }

      ctx.fillStyle = disturbed ? colors.accent : colorForBrightness(fieldBrightness);
      ctx.fillText(ch, px, py);
    }
  }

  requestAnimationFrame(draw);
}

function init() {
  readColors();
  sizeCanvas();
  buildGrid();
}

export function initHero() {
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener("mouseleave", () => {
    mouse.x = mouse.y = -9999;
  });

  window.addEventListener("resize", () => {
    startTime = null;
    init();
  });

  document.fonts.ready.then(() => {
    init();
    requestAnimationFrame(draw);
  });
}
