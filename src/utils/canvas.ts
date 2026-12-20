/**
 * Adds subtle organic cotton-paper noise grain to a 2D canvas.
 */
export function applyPaperGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strength: number
): void {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * strength;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Draws decorative dots at the four corners of a rectangular card frame.
 */
export function drawCornerDots(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  inset: number,
  radius: number,
  color: string
): void {
  ctx.fillStyle = color;
  const coords: [number, number][] = [
    [inset, inset],
    [width - inset, inset],
    [inset, height - inset],
    [width - inset, height - inset],
  ];
  for (const [x, y] of coords) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
