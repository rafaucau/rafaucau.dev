const colorScheme = matchMedia("(prefers-color-scheme: dark)");

const canvas = document.querySelector<HTMLCanvasElement>("#magnetic-field")!;
const ctx = canvas.getContext("2d");
if (!ctx) {
  throw new Error("Could not get canvas context");
}

const SPACING = 34;

const resizeCanvas = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.strokeStyle = colorScheme.matches ? "#40403c" : "#b6b5b0";
  ctx.lineCap = "round";
  ctx.lineWidth = 2;

  for (let x = SPACING / 2; x < canvas.width; x += SPACING) {
    for (let y = SPACING / 2; y < canvas.height; y += SPACING) {
      drawFiling(x, y, Math.random() * Math.PI, 12);
    }
  }
};

const drawFiling = (x: number, y: number, angleRad: number, length: number) => {
  ctx.beginPath();

  const dx = (Math.cos(angleRad) * length) / 2;
  const dy = (Math.sin(angleRad) * length) / 2;

  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
};

resizeCanvas();
addEventListener("resize", resizeCanvas, { passive: true });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", resizeCanvas);
