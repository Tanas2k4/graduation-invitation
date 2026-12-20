interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  kind: 'ribbon' | 'rect' | 'cap';
  color: string;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  swayPhase: number;
  swayAmp: number;
  gravity: number;
  drag: number;
}

const PALETTE = [
  '#E3B85B', // Champagne gold
  '#F2CC72', // Bright sun gold
  '#2E7FC7', // HUTECH cobalt blue
  '#5BA3E2', // Sky cobalt
  '#D43B42', // HUTECH crimson accent
  '#FFFFFF', // Crisp ivory white
];

function drawMiniMortarboard(ctx: CanvasRenderingContext2D, size: number): void {
  // Navy diamond mortarboard
  ctx.fillStyle = '#1B3152';
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.42);
  ctx.lineTo(size * 0.95, 0);
  ctx.lineTo(0, size * 0.36);
  ctx.lineTo(-size * 0.95, 0);
  ctx.closePath();
  ctx.fill();

  // Subtle gold rim
  ctx.strokeStyle = '#DFB65D';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Skullcap crown beneath
  ctx.fillStyle = '#142642';
  ctx.beginPath();
  ctx.moveTo(-size * 0.44, size * 0.1);
  ctx.lineTo(-size * 0.36, size * 0.5);
  ctx.quadraticCurveTo(0, size * 0.66, size * 0.36, size * 0.5);
  ctx.lineTo(size * 0.44, size * 0.1);
  ctx.closePath();
  ctx.fill();

  // Tiny gold tassel
  ctx.strokeStyle = '#E5BC62';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.45, size * 0.12, size * 0.58, size * 0.68);
  ctx.stroke();
}

/**
 * Fires a graceful, airy celebration burst combining HUTECH-champagne confetti ribbons
 * and miniature tossed graduation caps, then cleanly removes its overlay canvas.
 */
export function launchGraduationCelebration(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '60';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const particles: Particle[] = [];
  const isMobile = w < 640;
  const totalConfetti = isMobile ? 48 : 74;
  const totalCaps = isMobile ? 7 : 11;

  // Dual graceful fountains launching inward from lower-left & lower-right
  const spawnFromSide = (side: 'left' | 'right', kind: Particle['kind']) => {
    const originX = side === 'left' ? w * 0.16 : w * 0.84;
    const originY = h * 0.86;
    const dir = side === 'left' ? 1 : -1;

    const speedBase = kind === 'cap' ? 13.5 : 11.5;
    const angleSpread = (Math.random() - 0.5) * 0.55;
    const baseAngle = side === 'left' ? -Math.PI * 0.36 : -Math.PI * 0.64;
    const angle = baseAngle + angleSpread;
    const speed = (speedBase + Math.random() * 6.5) * (isMobile ? 0.82 : 1);

    particles.push({
      x: originX + (Math.random() - 0.5) * 50,
      y: originY + (Math.random() - 0.5) * 30,
      vx: Math.cos(angle) * speed + dir * (Math.random() * 1.4),
      vy: Math.sin(angle) * speed - Math.random() * 2.5,
      size:
        kind === 'cap'
          ? 12 + Math.random() * 5
          : kind === 'ribbon'
            ? 10 + Math.random() * 7
            : 6 + Math.random() * 4.5,
      kind,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * (kind === 'cap' ? 0.08 : 0.14),
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.07 + Math.random() * 0.1,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.35 + Math.random() * 0.65,
      gravity: kind === 'cap' ? 0.24 : 0.17 + Math.random() * 0.06,
      drag: kind === 'cap' ? 0.986 : 0.978,
    });
  };

  for (let i = 0; i < totalConfetti; i++) {
    const side = i % 2 === 0 ? 'left' : 'right';
    const kind = i % 3 === 0 ? 'ribbon' : 'rect';
    spawnFromSide(side, kind);
  }
  for (let i = 0; i < totalCaps; i++) {
    spawnFromSide(i % 2 === 0 ? 'left' : 'right', 'cap');
  }

  const startTime = performance.now();
  const durationMs = 4300;
  let lastTime = startTime;

  const frame = (now: number) => {
    const elapsed = now - startTime;
    const dtFactor = Math.min((now - lastTime) / 16.67, 2.2);
    lastTime = now;

    ctx.clearRect(0, 0, w, h);

    // Smooth global fade-out during the final 1.2s
    const fadeWindow = elapsed > durationMs - 1200 ? 1 - (elapsed - (durationMs - 1200)) / 1200 : 1;
    const globalAlpha = Math.max(0, Math.min(1, fadeWindow));

    let alive = 0;
    for (const p of particles) {
      p.vx *= Math.pow(p.drag, dtFactor);
      p.vy = p.vy * Math.pow(p.drag, dtFactor) + p.gravity * dtFactor;
      p.x += (p.vx + Math.sin(elapsed * 0.004 + p.swayPhase) * p.swayAmp) * dtFactor;
      p.y += p.vy * dtFactor;
      p.rotation += p.vRot * dtFactor;
      p.tilt += p.vTilt * dtFactor;

      if (p.y > h + 60) continue;
      alive += 1;

      ctx.save();
      ctx.globalAlpha = globalAlpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.kind === 'cap') {
        const flipScale = 0.72 + 0.28 * Math.cos(p.tilt * 0.55);
        ctx.scale(1, flipScale);
        drawMiniMortarboard(ctx, p.size);
      } else if (p.kind === 'ribbon') {
        // Tumbling slim luxury ribbon strip
        ctx.scale(1, Math.cos(p.tilt));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.85, -p.size * 0.22, p.size * 1.7, p.size * 0.44);
      } else {
        // Tumbling metallic square/diamond confetti
        ctx.scale(Math.cos(p.tilt), 1);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.36, p.size, p.size * 0.72);
      }

      ctx.restore();
    }

    if (elapsed < durationMs && alive > 0) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
}
