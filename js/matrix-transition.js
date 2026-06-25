// Matrix transition effect
// Inspired by cmatrix terminal program
// Implements a "rain" of ascii characters
// It's being used between sections
// It returns a callback when the animation is done, so the next section can be revealed

const CHARS = "!@#$%^&*()_+<>?~.,`0123456789";
const FS = 24; // character font size in px
const ROW_H = FS + 2; // row height
const COL_W = FS + 2; // column step
const RAIN_MS = 600;
const FADE_MS = 100;

function rand() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

function liveColors() {
  const s = getComputedStyle(document.documentElement);
  return {
    bg: s.getPropertyValue("--bg").trim(),
    head: s.getPropertyValue("--accent").trim(),
  };
}

export function matrixTransition(callback) {
  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed",
    top: "0",
    right: "0",
    bottom: "0",
    left: "0",
    zIndex: "9999", // above everything
    background: liveColors().bg,
    opacity: "0",
    transition: "opacity 100ms ease", // fade in
    pointerEvents: "all",
  });

  const cv = document.createElement("canvas");
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
  Object.assign(cv.style, {
    position: "absolute",
    top: "0",
    left: "0",
    width: cv.width + "px",
    height: cv.height + "px",
    display: "block",
  });
  overlay.appendChild(cv); // add canvas to overlay
  document.body.appendChild(overlay); // add overlay to body

  overlay.getBoundingClientRect();
  overlay.style.opacity = "1";

  const ctx = cv.getContext("2d");
  const fontFamily = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-mono")
    .trim();
  const cols = Math.floor(cv.width / COL_W);
  const rows = Math.ceil(cv.height / ROW_H);

  // compute speed - drops always are in full height within RAIN_MS.
  const frames = RAIN_MS / 33;
  const SPEED = Math.max(1, Math.round(rows / frames));

  const drops = Array.from({ length: cols }, () => {
    if (Math.random() < 0.6) {
      // if 60% chance - add spaces
      return -Math.floor(Math.random() * 30); // add 30 spaces to beginning of each column
    }
    return -Math.floor(Math.random() * 3); // no spaces for some columns
  });

  let frame = 0;

  function draw() {
    const { bg, head } = liveColors();

    if (frame === 0) {
      // clear first
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cv.width, cv.height);
    }

    ctx.font = `bold ${FS}px ${fontFamily}`;
    ctx.textBaseline = "top";
    frame++;

    for (let i = 0; i < cols; i++) {
      const row = drops[i];
      if (row < 0) {
        drops[i]++;
        continue;
      }

      if (Math.random() > 0.3) {
        ctx.fillStyle = head;
        ctx.fillText(rand(), i * COL_W, row * ROW_H);
      }
      // else: draw spaces

      drops[i] += SPEED;
    }
  }

  const timer = setInterval(draw, 33);

  setTimeout(() => {
    clearInterval(timer);
    callback();
    overlay.style.transition = `opacity ${FADE_MS}ms ease`;
    overlay.style.opacity = "0";
    setTimeout(() => overlay.remove(), FADE_MS);
  }, RAIN_MS);
}
