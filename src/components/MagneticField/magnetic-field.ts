const darkColorScheme = matchMedia("(prefers-color-scheme: dark)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wideLayout = matchMedia("(min-width: 48rem) and (orientation: landscape)");

const canvas = document.querySelector<HTMLCanvasElement>("#magnetic-field")!;
const ctx = canvas.getContext("2d");
if (!ctx) {
  throw new Error("Could not get canvas context");
}

const SPACING = 34;
const MIN_LENGTH = SPACING * 0.34;
const MAX_LENGTH = SPACING * 0.66;
const POLE_FALLOFF = 32;
const POLE_SOFTENING = 0.002;
const POLE_FADE_DISTANCE = 0.2;

let width = 0;
let height = 0;
const cursorPole = { x: 0, y: 0, charge: 1 };
const fixedPole = { x: 0, y: 0, charge: -1 };
const singlePole = [cursorPole];
const bothPoles = [cursorPole, fixedPole];

const resetPoles = () => {
  const isWide = wideLayout.matches;
  cursorPole.x = width * (isWide ? 0.56 : 0.55);
  cursorPole.y = height * (isWide ? 0.34 : 0.25);
  fixedPole.x = width * 0.82;
  fixedPole.y = height * 0.68;
  requestDraw();
};

const resizeCanvas = () => {
  const dpr = window.devicePixelRatio || 1;

  width = canvas.clientWidth;
  height = canvas.clientHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.lineCap = "round";

  resetPoles();
};

const drawFiling = (x: number, y: number, angleRad: number, strength: number) => {
  ctx.beginPath();

  const length = MIN_LENGTH + (MAX_LENGTH - MIN_LENGTH) * strength;
  const dx = (Math.cos(angleRad) * length) / 2;
  const dy = (Math.sin(angleRad) * length) / 2;

  const isHot = strength > 0.55;

  if (darkColorScheme.matches) {
    ctx.strokeStyle = isHot ? "#6eb4f7" : "#CFCCC2";
    ctx.globalAlpha = isHot ? 1 : strength > 0.22 ? 0.62 : 0.26;
  } else {
    ctx.strokeStyle = "#2f6be0";
    ctx.globalAlpha = isHot ? 1 : strength > 0.22 ? 0.55 : 0.3;
  }
  ctx.lineWidth = 1.5 + 2.5 * strength ** 2;

  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
};

let framePending = false;

const draw = () => {
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width, height);
  if (scale === 0) return;

  // Fade the opposite pole on approach so the two fields never cancel across the entire canvas.
  const separation = Math.hypot(cursorPole.x - fixedPole.x, cursorPole.y - fixedPole.y);
  fixedPole.charge = -Math.min(1, separation / (scale * POLE_FADE_DISTANCE));
  const poles = wideLayout.matches ? bothPoles : singlePole;

  for (let x = SPACING / 2; x < width; x += SPACING) {
    for (let y = SPACING / 2; y < height; y += SPACING) {
      let fieldX = 0;
      let fieldY = 0;
      let strength = 0;

      for (const pole of poles) {
        const dx = (pole.x - x) / scale;
        const dy = (pole.y - y) / scale;
        const d2 = dx * dx + dy * dy;
        const pull = pole.charge / (d2 + POLE_SOFTENING);

        fieldX += dx * pull;
        fieldY += dy * pull;
        strength = Math.max(strength, Math.abs(pole.charge) / (1 + d2 * POLE_FALLOFF));
      }

      drawFiling(x, y, Math.atan2(fieldY, fieldX), strength);
    }
  }
};

const requestDraw = () => {
  if (framePending) return;
  framePending = true;

  requestAnimationFrame(() => {
    framePending = false;
    draw();
  });
};

resizeCanvas();
addEventListener("resize", resizeCanvas, { passive: true });
wideLayout.addEventListener("change", resetPoles);
darkColorScheme.addEventListener("change", requestDraw);

const moveCursorPole = (x: number, y: number) => {
  if (reducedMotion.matches) return;

  cursorPole.x = x;
  cursorPole.y = y;
  requestDraw();
};

const handleTouch = (event: TouchEvent) => {
  if (event.touches.length !== 1) return;

  const touch = event.touches[0];
  moveCursorPole(touch.clientX, touch.clientY);
};

addEventListener(
  "pointermove",
  (event) => {
    if (event.pointerType === "touch") return;
    moveCursorPole(event.clientX, event.clientY);
  },
  { passive: true },
);
addEventListener("touchstart", handleTouch, { passive: true });
addEventListener("touchmove", handleTouch, { passive: true });
