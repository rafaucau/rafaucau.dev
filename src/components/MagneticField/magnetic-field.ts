const colorScheme = matchMedia("(prefers-color-scheme: dark)");

const canvas = document.querySelector<HTMLCanvasElement>("#magnetic-field")!;
const ctx = canvas.getContext("2d");
if (!ctx) {
  throw new Error("Could not get canvas context");
}

const SPACING = 34;

let width = 0;
let height = 0;
const magnet = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
};

const resizeCanvas = () => {
  const dpr = window.devicePixelRatio || 1;

  width = canvas.clientWidth;
  height = canvas.clientHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  magnet.x = width / 2;
  magnet.y = height / 2;

  ctx.strokeStyle = colorScheme.matches ? "#40403c" : "#b6b5b0";
  ctx.lineCap = "round";
  ctx.lineWidth = 2;

  requestDraw();
};

const drawFiling = (x: number, y: number, angleRad: number, length: number) => {
  ctx.beginPath();

  const dx = (Math.cos(angleRad) * length) / 2;
  const dy = (Math.sin(angleRad) * length) / 2;

  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
};

let framePending = false;

const draw = () => {
  ctx.clearRect(0, 0, width, height);

  for (let x = SPACING / 2; x < width; x += SPACING) {
    for (let y = SPACING / 2; y < height; y += SPACING) {
      const dx = magnet.x - x;
      const dy = magnet.y - y;

      drawFiling(x, y, Math.atan2(dy, dx), 12);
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
colorScheme.addEventListener("change", resizeCanvas);

const moveMagnet = (x: number, y: number) => {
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
