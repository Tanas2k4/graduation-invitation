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

export interface GuillocheBorderOptions {
  outerInset?: number;
  bandWidth?: number;
  period?: number;
  goldRgb?: string;
}

/**
 * Draws an ornate, thin champagne-gold guilloché certificate border (braided sinusoidal
 * security waves, fine framing hairlines, and 4 corner rosettes) with pure vector math.
 * Inspired by university diplomas & HUTECH certificates while staying airy and editorial.
 */
export function drawGuillocheBorder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: GuillocheBorderOptions = {}
): void {
  const inset = options.outerInset ?? 26;
  const bw = options.bandWidth ?? 30;
  const period = options.period ?? 24;
  const rgb = options.goldRgb ?? '176, 133, 53';
  const inner = inset + bw;
  const mid = inset + bw / 2;

  ctx.save();

  // Subtle champagne wash strictly inside the 4 border ribbon bands (leaves center untouched)
  ctx.fillStyle = `rgba(${rgb}, 0.055)`;
  ctx.fillRect(inset, inset, width - inset * 2, bw);
  ctx.fillRect(inset, height - inner, width - inset * 2, bw);
  ctx.fillRect(inset, inner, bw, height - inner * 2);
  ctx.fillRect(width - inner, inner, bw, height - inner * 2);

  // Outer & inner double champagne-gold framing hairlines
  ctx.strokeStyle = `rgba(${rgb}, 0.72)`;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  ctx.strokeRect(inner, inner, width - inner * 2, height - inner * 2);

  ctx.strokeStyle = `rgba(${rgb}, 0.42)`;
  ctx.lineWidth = 0.85;
  ctx.strokeRect(inset + 4, inset + 4, width - (inset + 4) * 2, height - (inset + 4) * 2);
  ctx.strokeRect(inner - 4, inner - 4, width - (inner - 4) * 2, height - (inner - 4) * 2);

  // Quiet academic-navy inner hairline anchoring the diploma frame to the site palette
  ctx.strokeStyle = 'rgba(27, 49, 82, 0.14)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(inner + 8, inner + 8, width - (inner + 8) * 2, height - (inner + 8) * 2);

  // Braided 4-phase sinusoidal waves along each straight side (stopping at corner rosettes)
  const amp = (bw - 12) * 0.44;
  const drawEdge = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    nx: number,
    ny: number
  ) => {
    const length = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / length;
    const dy = (y1 - y0) / length;
    const cycles = Math.max(2, Math.round(length / period));
    const steps = cycles * 18;

    const phases: Array<[number, number, number]> = [
      [0, 0.58, 0.95],
      [Math.PI, 0.58, 0.95],
      [Math.PI / 2, 0.34, 0.72],
      [(3 * Math.PI) / 2, 0.34, 0.72],
    ];

    for (const [phase, alpha, lw] of phases) {
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const off = Math.sin(t * cycles * Math.PI * 2 + phase) * amp;
        const px = x0 + dx * t * length + nx * off;
        const py = y0 + dy * t * length + ny * off;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
      ctx.lineWidth = lw;
      ctx.stroke();
    }

    // Fine pearl dots centered inside each braided loop
    ctx.fillStyle = `rgba(${rgb}, 0.56)`;
    for (let c = 0; c <= cycles; c++) {
      const t = c / cycles;
      const px = x0 + dx * t * length;
      const py = y0 + dy * t * length;
      ctx.beginPath();
      ctx.arc(px, py, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  drawEdge(inner, mid, width - inner, mid, 0, 1);
  drawEdge(inner, height - mid, width - inner, height - mid, 0, 1);
  drawEdge(mid, inner, mid, height - inner, 1, 0);
  drawEdge(width - mid, inner, width - mid, height - inner, 1, 0);

  // 4 intricate miniature guilloché rosettes nestled cleanly in the corners
  const rMax = bw * 0.38;
  const corners: Array<[number, number]> = [
    [mid, mid],
    [width - mid, mid],
    [mid, height - mid],
    [width - mid, height - mid],
  ];

  for (const [cx, cy] of corners) {
    for (const [phase, alpha] of [
      [0, 0.7],
      [Math.PI, 0.42],
    ] as Array<[number, number]>) {
      ctx.beginPath();
      const segs = 128;
      for (let k = 0; k <= segs; k++) {
        const th = (k / segs) * Math.PI * 2;
        const rr = rMax * (0.58 + 0.42 * Math.cos(8 * th + phase));
        const px = cx + Math.cos(th) * rr;
        const py = cy + Math.sin(th) * rr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(${rgb}, 0.78)`;
    ctx.beginPath();
    ctx.arc(cx, cy, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
