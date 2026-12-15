const colorScheme = matchMedia("(prefers-color-scheme: dark)");

const canvas = document.querySelector<HTMLCanvasElement>("#magnetic-field")!;
const ctx = canvas.getContext("2d");
if (!ctx) {
  throw new Error("Could not get canvas context");
}

const SPACING = 34;

const magnet = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
};

const resizeCanvas = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  magnet.x = canvas.width / 2;
  magnet.y = canvas.height / 2;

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
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let x = SPACING / 2; x < canvas.width; x += SPACING) {
    for (let y = SPACING / 2; y < canvas.height; y += SPACING) {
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

addEventListener(
  "pointermove",
  (event) => {
    magnet.x = event.clientX;
    magnet.y = event.clientY;
    requestDraw();
  },
  { passive: true },
);
