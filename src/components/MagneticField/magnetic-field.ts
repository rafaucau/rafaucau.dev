const darkColorScheme = matchMedia("(prefers-color-scheme: dark)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const canvas = document.querySelector<HTMLCanvasElement>("#magnetic-field")!;
const ctx = canvas.getContext("2d");
if (!ctx) {
  throw new Error("Could not get canvas context");
}

const SPACING = 34;
const MIN_LENGTH = SPACING * 0.34;
const MAX_LENGTH = SPACING * 0.66;

let width = 0;
let height = 0;
const magnet = { x: 0, y: 0 };

const resizeCanvas = () => {
  const dpr = window.devicePixelRatio || 1;

  width = canvas.clientWidth;
  height = canvas.clientHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const isPortrait = height > width;
  magnet.x = width * (isPortrait ? 0.55 : 0.68);
  magnet.y = height * (isPortrait ? 0.25 : 0.35);

  ctx.lineCap = "round";

  requestDraw();
};

const drawFiling = (x: number, y: number, angleRad: number, strength: number) => {
  ctx.beginPath();

  const length = MIN_LENGTH + (MAX_LENGTH - MIN_LENGTH) * strength;
  const dx = (Math.cos(angleRad) * length) / 2;
  const dy = (Math.sin(angleRad) * length) / 2;

  const isHot = strength > 0.55;

  if (isHot) {
    ctx.strokeStyle = darkColorScheme.matches ? "#6eb4f7" : "#0062c9";
  } else {
    ctx.strokeStyle = darkColorScheme.matches ? "#CFCCC2" : "#2B2A27";
  }
  ctx.globalAlpha = isHot ? 1 : strength > 0.22 ? 0.62 : 0.26;
  ctx.lineWidth = 1.5 + 2.5 * strength ** 2;

  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
};

let framePending = false;

const draw = () => {
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width, height);

  for (let x = SPACING / 2; x < width; x += SPACING) {
    for (let y = SPACING / 2; y < height; y += SPACING) {
      const dx = (magnet.x - x) / scale;
      const dy = (magnet.y - y) / scale;

      const d2 = dx * dx + dy * dy;
      const strength = 1 / (1 + d2 * 32);

      drawFiling(x, y, Math.atan2(dy, dx), strength);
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
darkColorScheme.addEventListener("change", requestDraw);

const moveMagnet = (x: number, y: number) => {
  if (reducedMotion.matches) return;

  magnet.x = x;
  magnet.y = y;
  requestDraw();
};

const handleTouch = (event: TouchEvent) => {
  if (event.touches.length !== 1) return;

  const touch = event.touches[0];
  moveMagnet(touch.clientX, touch.clientY);
};

addEventListener(
  "pointermove",
  (event) => {
    if (event.pointerType === "touch") return;
    moveMagnet(event.clientX, event.clientY);
  },
  { passive: true },
);
addEventListener("touchstart", handleTouch, { passive: true });
addEventListener("touchmove", handleTouch, { passive: true });
