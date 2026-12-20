import * as THREE from 'three';
import { GRADUATION_CONFIG, MilestoneItem } from '../data/graduationConfig';
import { applyPaperGrain, drawGuillocheBorder } from '../utils/canvas';

/**
 * Generates a tactile fine cotton/linen paper texture with organic grain, optional weave, and subtle vignette.
 */
export function createPaperTexture(
  baseHex: string,
  grainStrength = 10,
  linen = false
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (linen) {
    // Subtle cross-hatched luxury linen stationery weave
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 6) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(12, 34, 64, 0.045)';
    for (let i = 3; i < size; i += 6) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const grad = ctx.createRadialGradient(
    size * 0.45,
    size * 0.4,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.8
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.07)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.11)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  applyPaperGrain(ctx, size, size, grainStrength);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a bright warm porcelain-ivory envelope liner with delicate HUTECH gold & blue lattice.
 */
export function createEnvelopeLinerTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#FFFDF8');
  bg.addColorStop(1, '#F5EFE2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(218, 168, 52, 0.24)';
  ctx.lineWidth = 1;
  const step = 36;
  for (let i = -size; i < size * 2; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, size);
    ctx.lineTo(i + size, 0);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(20, 114, 196, 0.24)';
  for (let x = 0; x <= size; x += step) {
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a detailed embossed HUTECH 31st Anniversary (1995-2026) crimson-red wax seal
 * with antique-gold 3D relief bump map.
 */
export function createWaxSealTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = size;
  mapCanvas.height = size;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;

  const drawSeal = () => {
    const ctx = mapCanvas.getContext('2d')!;
    const bCtx = bumpCanvas.getContext('2d')!;
    const cx = size / 2;
    const cy = size / 2;

    // Crimson-red HUTECH wax base with glossy radial lighting
    const radGrad = ctx.createRadialGradient(cx - 44, cy - 44, 20, cx, cy, size * 0.48);
    radGrad.addColorStop(0, '#EA484E');
    radGrad.addColorStop(0.5, '#C92128');
    radGrad.addColorStop(0.84, '#9E161C');
    radGrad.addColorStop(1, '#750D12');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, size, size);

    // Outer embossed gold wax rim
    ctx.strokeStyle = 'rgba(255, 228, 168, 0.78)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.37, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(84, 10, 14, 0.52)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    // Fine inner ring
    ctx.strokeStyle = 'rgba(255, 228, 168, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.315, 0, Math.PI * 2);
    ctx.stroke();

    // Stylized "31" embossed in warm antique gold
    const drawEmblemGlyphs = (target: CanvasRenderingContext2D, mainColor: string, bannerBg: string, bannerFg: string) => {
      target.save();
      target.textAlign = 'center';
      target.textBaseline = 'middle';

      // Big bold "31"
      target.fillStyle = mainColor;
      target.font = '800 184px "Be Vietnam Pro", Arial, sans-serif';
      target.fillText('31', cx - 2, cy - 32);

      // Small curved-end banner ribbon "1995 - 2026" overlapping lower base of "31"
      target.fillStyle = bannerBg;
      target.beginPath();
      target.roundRect(cx - 102, cy + 28, 204, 34, 6);
      target.fill();

      target.fillStyle = bannerFg;
      target.font = '700 20px "Be Vietnam Pro", Arial, sans-serif';
      target.fillText('1995 – 2026', cx, cy + 46);

      // Bold "HUTECH" wordmark underneath
      target.fillStyle = mainColor;
      target.font = '800 44px "Be Vietnam Pro", Arial, sans-serif';
      target.fillText('HUTECH', cx, cy + 98);
      target.restore();
    };

    // Subtle dark recessed shadow offset for convincing 3D stamped depth
    ctx.save();
    ctx.translate(2.5, 3);
    drawEmblemGlyphs(ctx, 'rgba(72, 6, 10, 0.55)', 'rgba(65, 5, 8, 0.45)', 'rgba(0, 0, 0, 0)');
    ctx.restore();

    // Gold-relief foreground stamp
    drawEmblemGlyphs(ctx, '#F9DF9B', '#B21C22', '#FFF4CE');

    // Matching Bump Map for physical 3D light catch
    bCtx.fillStyle = '#686868';
    bCtx.fillRect(0, 0, size, size);

    bCtx.strokeStyle = '#ffffff';
    bCtx.lineWidth = 36;
    bCtx.beginPath();
    bCtx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    bCtx.stroke();

    bCtx.fillStyle = '#424242';
    bCtx.beginPath();
    bCtx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    bCtx.fill();

    drawEmblemGlyphs(bCtx, '#f0f0f0', '#b8b8b8', '#484848');
  };

  drawSeal();

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  if (typeof document !== 'undefined' && document.fonts) {
    void document.fonts.ready.then(() => {
      drawSeal();
      map.needsUpdate = true;
      bumpMap.needsUpdate = true;
    });
  }

  return { map, bumpMap };
}

/**
 * Renders the crisp HiDPI landscape porcelain-white & navy/gold graduation invitation card texture.
 */
export function drawInvitationCardCanvas(
  canvas: HTMLCanvasElement,
  watermarkImg?: HTMLImageElement | null
): void {
  const logicalW = 1360;
  const logicalH = 880;
  const scaleX = canvas.width / logicalW;
  const scaleY = canvas.height / logicalH;
  const w = logicalW;
  const h = logicalH;

  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  // Crisp bright warm porcelain-white paper background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.6, '#FEFDF9');
  bg.addColorStop(1, '#F8F4EC');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle lithograph-style HUTECH building & pink blossoms watermark inside the frame
  if (watermarkImg) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.drawImage(watermarkImg, 56, 56, w - 112, h - 112);
    ctx.restore();
  }

  // Ornate thin champagne-gold guilloché diploma border
  drawGuillocheBorder(ctx, w, h, { outerInset: 28, bandWidth: 30, period: 26 });

  // Top ornamental gold laurel branch
  ctx.save();
  ctx.translate(w / 2, 134);
  ctx.strokeStyle = '#AD8132';
  ctx.fillStyle = '#AD8132';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-92, 4);
  ctx.quadraticCurveTo(0, -10, 92, 4);
  ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const lx = i * 24;
    const dir = i < 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(lx, -9, 10, 4.4, dir * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(lx - dir * 4, 12, 9, 4, -dir * 0.44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.textAlign = 'center';

  // Ceremony eyebrow
  ctx.fillStyle = '#4B5868';
  ctx.font = '500 23px "Be Vietnam Pro", sans-serif';
  ctx.fillText('LỄ TỐT NGHIỆP ĐẠI HỌC', w / 2, 214);

  // Graduate Name in crisp rich navy serif italic
  ctx.fillStyle = '#132238';
  ctx.font = 'italic 600 112px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.graduateName, w / 2, 346);

  // Degree in rich antique gold
  ctx.fillStyle = '#926B24';
  ctx.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.degree, w / 2, 414);

  // Hairline divider
  ctx.strokeStyle = 'rgba(166, 124, 46, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 105, 468);
  ctx.lineTo(w / 2 + 105, 468);
  ctx.stroke();

  // Date & Time row
  ctx.fillStyle = '#131E2B';
  ctx.font = 'italic 600 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${GRADUATION_CONFIG.dateDisplayFull}  ·  ${GRADUATION_CONFIG.timeDisplay}`, w / 2, 560);

  // Venue
  ctx.fillStyle = '#1B3152';
  ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.venueShort, w / 2, 648);

  // University subtitle
  ctx.fillStyle = '#435263';
  ctx.font = '500 25px "Be Vietnam Pro", sans-serif';
  ctx.fillText(GRADUATION_CONFIG.venueCardSubline, w / 2, 706);

  ctx.restore();
}

export function createInvitationCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  // 2x HiDPI resolution (2720x1760) for razor-sharp serif typography in WebGL
  canvas.width = 2720;
  canvas.height = 1760;

  let watermarkImg: HTMLImageElement | null = null;
  const redraw = () => {
    drawInvitationCardCanvas(canvas, watermarkImg);
    texture.needsUpdate = true;
  };

  drawInvitationCardCanvas(canvas, null);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  if (typeof document !== 'undefined' && document.fonts) {
    void document.fonts.ready.then(redraw);
  }

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      watermarkImg = img;
      redraw();
    };
    img.src = './hutech-watermark.webp';
  }

  return texture;
}

/**
 * Generates a soft realistic studio drop shadow texture for light-mode 3D cards & envelope.
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Layered blurred rounded rectangle shadow
  const layers = [
    { inset: 70, alpha: 0.08, blur: 44 },
    { inset: 86, alpha: 0.11, blur: 24 },
    { inset: 96, alpha: 0.12, blur: 10 },
  ];

  layers.forEach(({ inset, alpha, blur }) => {
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = `rgba(24, 34, 52, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(inset, inset, size - inset * 2, size - inset * 2, 28);
    ctx.fill();
    ctx.restore();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates crisp minimalist illustrated Polaroid textures with clean border for light backgrounds.
 */
export function createPolaroidTexture(milestone: MilestoneItem): THREE.CanvasTexture {
  const w = 512;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const draw = (loadedImg?: HTMLImageElement) => {
    // Crisp white museum-card Polaroid frame
    const frameGrad = ctx.createLinearGradient(0, 0, w, h);
    frameGrad.addColorStop(0, '#FFFFFF');
    frameGrad.addColorStop(1, '#F5F0E6');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp outer card edge so white Polaroid stands out cleanly on sky background
    ctx.strokeStyle = 'rgba(29, 49, 79, 0.14)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);

    const pad = 28;
    const photoW = w - pad * 2;
    const photoH = 445;

    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, photoW, photoH);
    ctx.clip();

    if (loadedImg && loadedImg.naturalWidth > 0) {
      // Object-fit: cover crop for user's real photos
      const imgRatio = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const boxRatio = photoW / photoH;
      let drawW = photoW;
      let drawH = photoH;
      let dx = pad;
      let dy = pad;
      if (imgRatio > boxRatio) {
        drawH = photoH;
        drawW = photoH * imgRatio;
        dx = pad - (drawW - photoW) / 2;
      } else {
        drawW = photoW;
        drawH = photoW / imgRatio;
        dy = pad - (drawH - photoH) / 2;
      }
      ctx.drawImage(loadedImg, dx, dy, drawW, drawH);
    } else if (milestone.illustration === 'campus-rain') {
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#303A4A');
      sky.addColorStop(0.65, '#4A576A');
      sky.addColorStop(1, '#262E3B');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      ctx.strokeStyle = 'rgba(225, 232, 245, 0.28)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 65; i++) {
        const rx = pad + ((i * 73) % photoW);
        const ry = pad + ((i * 119) % (photoH - 60));
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 26);
        ctx.stroke();
      }

      const lamp = ctx.createRadialGradient(
        pad + photoW * 0.5,
        pad + photoH * 0.54,
        15,
        pad + photoW * 0.5,
        pad + photoH * 0.54,
        180
      );
      lamp.addColorStop(0, 'rgba(246, 224, 178, 0.28)');
      lamp.addColorStop(1, 'rgba(246, 224, 178, 0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(pad, pad, photoW, photoH);

      const ux = pad + photoW * 0.5;
      const uy = pad + photoH * 0.52;
      ctx.fillStyle = '#181E29';
      ctx.beginPath();
      ctx.arc(ux, uy, 118, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#181E29';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ux, uy - 128);
      ctx.lineTo(ux, uy + 82);
      ctx.stroke();

      ctx.fillStyle = '#1E2532';
      ctx.beginPath();
      ctx.arc(ux - 28, uy + 52, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(ux - 54, uy + 80, 52, 130, 24);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ux + 28, uy + 60, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(ux + 4, uy + 86, 48, 124, 22);
      ctx.fill();
    } else if (milestone.illustration === 'coffee-code') {
      // Cozy late-night desk lamp, glowing laptop screen & warm coffee steam
      const bg = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      bg.addColorStop(0, '#1C283B');
      bg.addColorStop(0.6, '#2A3B54');
      bg.addColorStop(1, '#1A202C');
      ctx.fillStyle = bg;
      ctx.fillRect(pad, pad, photoW, photoH);

      // Desk surface
      ctx.fillStyle = '#3C322A';
      ctx.fillRect(pad, pad + 320, photoW, photoH - 320);

      // Warm laptop screen glow
      const screenGlow = ctx.createRadialGradient(
        pad + 200,
        pad + 240,
        20,
        pad + 200,
        pad + 240,
        180
      );
      screenGlow.addColorStop(0, 'rgba(170, 214, 255, 0.34)');
      screenGlow.addColorStop(1, 'rgba(170, 214, 255, 0)');
      ctx.fillStyle = screenGlow;
      ctx.fillRect(pad, pad, photoW, photoH);

      // Laptop
      ctx.fillStyle = '#182232';
      ctx.beginPath();
      ctx.roundRect(pad + 86, pad + 172, 215, 146, 10);
      ctx.fill();
      ctx.fillStyle = '#253956';
      ctx.fillRect(pad + 98, pad + 184, 191, 122);

      // Stylized code lines on screen
      const codeColors = ['#8EC8F8', '#F2D08B', '#A3DFB8', '#E5B2A8'];
      for (let r = 0; r < 6; r++) {
        ctx.fillStyle = codeColors[r % codeColors.length];
        ctx.fillRect(pad + 114 + (r % 2) * 18, pad + 202 + r * 16, 70 + ((r * 37) % 85), 6);
      }
      ctx.fillStyle = '#536275';
      ctx.fillRect(pad + 64, pad + 318, 258, 12);

      // Coffee mug + rising warm steam
      ctx.fillStyle = '#F2E7D3';
      ctx.beginPath();
      ctx.roundRect(pad + 344, pad + 266, 54, 62, 8);
      ctx.fill();
      ctx.strokeStyle = '#F2E7D3';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(pad + 398, pad + 296, 14, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 240, 210, 0.45)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let s = 0; s < 3; s++) {
        const sx = pad + 358 + s * 13;
        ctx.beginPath();
        ctx.moveTo(sx, pad + 254);
        ctx.quadraticCurveTo(sx - 8, pad + 234, sx + 4, pad + 214);
        ctx.stroke();
      }
    } else if (milestone.illustration === 'library-night') {
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#F6E2BD');
      sky.addColorStop(0.55, '#E4BA86');
      sky.addColorStop(1, '#583A2E');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      ctx.strokeStyle = 'rgba(72, 48, 38, 0.5)';
      ctx.lineWidth = 2;
      for (let x = pad + 40; x < pad + photoW; x += 95) {
        ctx.beginPath();
        ctx.moveTo(x, pad + 125);
        ctx.lineTo(x, pad + 290);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(pad, pad + 152);
      ctx.lineTo(pad + photoW, pad + 152);
      ctx.stroke();

      const trainY = pad + 215;
      ctx.fillStyle = '#4B3227';
      ctx.fillRect(pad, trainY, photoW, 75);
      ctx.fillStyle = '#F8E7BE';
      for (let x = pad + 18; x < pad + photoW - 20; x += 48) {
        ctx.fillRect(x, trainY + 14, 30, 32);
      }

      ctx.fillStyle = '#332018';
      ctx.fillRect(pad, trainY + 75, photoW, photoH - (trainY - pad) - 75);
    } else if (milestone.illustration === 'friends-trip') {
      // Bright coastal road-trip blue sky, soft clouds & distant sea horizon
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#7ABAEF');
      sky.addColorStop(0.55, '#C7E6FC');
      sky.addColorStop(0.68, '#4F8BB8');
      sky.addColorStop(1, '#E6D6B8');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      // Fluffy clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      const drawPuff = (cx: number, cy: number, r: number) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - r * 0.25, r * 1.1, 0, Math.PI * 2);
        ctx.arc(cx + r * 1.9, cy, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      };
      drawPuff(pad + 80, pad + 110, 32);
      drawPuff(pad + 270, pad + 150, 26);

      // Sea strip
      ctx.fillStyle = '#3E7CA8';
      ctx.fillRect(pad, pad + 286, photoW, 56);
      // Shimmering waves
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(pad + 90, pad + 306, 90, 4);
      ctx.fillRect(pad + 240, pad + 320, 120, 4);

      // Three friend silhouettes facing the ocean
      ctx.fillStyle = '#1E2E42';
      const friendsX = [pad + 175, pad + 228, pad + 280];
      friendsX.forEach((fx, i) => {
        const hOff = i === 1 ? -8 : 0;
        ctx.beginPath();
        ctx.arc(fx, pad + 318 + hOff, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(fx - 15, pad + 334 + hOff, 30, 74 - hOff, 10);
        ctx.fill();
      });
    } else if (milestone.illustration === 'hill-friends') {
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#F5E7C9');
      sky.addColorStop(0.55, '#DFC493');
      sky.addColorStop(1, '#9E855B');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      const sun = ctx.createRadialGradient(
        pad + photoW * 0.72,
        pad + 120,
        10,
        pad + photoW * 0.72,
        pad + 120,
        140
      );
      sun.addColorStop(0, 'rgba(255, 249, 232, 0.78)');
      sun.addColorStop(1, 'rgba(255, 249, 232, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(pad, pad, photoW, photoH);

      ctx.fillStyle = '#8F8258';
      ctx.beginPath();
      ctx.ellipse(pad + photoW * 0.5, pad + photoH + 45, photoW * 0.85, 220, 0, Math.PI, 0);
      ctx.fill();

      const tx = pad + photoW * 0.42;
      const ty = pad + 285;
      ctx.fillStyle = '#544935';
      ctx.fillRect(tx - 12, ty - 65, 24, 90);
      ctx.beginPath();
      ctx.arc(tx, ty - 95, 76, 0, Math.PI * 2);
      ctx.arc(tx - 58, ty - 75, 52, 0, Math.PI * 2);
      ctx.arc(tx + 60, ty - 72, 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3C3426';
      ctx.fillRect(pad + photoW * 0.58, pad + 262, 16, 48);
      ctx.beginPath();
      ctx.arc(pad + photoW * 0.58 + 8, pad + 252, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillRect(pad + photoW * 0.64, pad + 266, 15, 44);
      ctx.beginPath();
      ctx.arc(pad + photoW * 0.64 + 7.5, pad + 256, 7.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (milestone.illustration === 'sunset-campus') {
      // Warm coral-peach sunset over modern campus architecture silhouettes
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#5E7AA6');
      sky.addColorStop(0.45, '#E4A88B');
      sky.addColorStop(0.8, '#F6D7A8');
      sky.addColorStop(1, '#2D3A4F');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      // Setting sun disc
      ctx.fillStyle = 'rgba(255, 248, 224, 0.88)';
      ctx.beginPath();
      ctx.arc(pad + photoW * 0.5, pad + 245, 58, 0, Math.PI * 2);
      ctx.fill();

      // Campus building skyline
      ctx.fillStyle = '#253348';
      ctx.fillRect(pad, pad + 265, 130, 180);
      ctx.fillRect(pad + 110, pad + 225, 110, 220);
      ctx.fillRect(pad + 290, pad + 245, 170, 200);
      ctx.fillRect(pad, pad + 345, photoW, 100);

      // Warm glowing windows
      ctx.fillStyle = 'rgba(255, 232, 178, 0.72)';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillRect(pad + 126 + c * 28, pad + 244 + r * 28, 16, 16);
          ctx.fillRect(pad + 312 + c * 38, pad + 264 + r * 26, 22, 14);
        }
      }
    } else if (milestone.illustration === 'confetti-sky') {
      // Bright joyful blue sky with tossed graduation caps silhouettes!
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#6FB2EA');
      sky.addColorStop(0.65, '#BFE1FB');
      sky.addColorStop(1, '#F1F8FE');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      // Soft sun glow
      const glow = ctx.createRadialGradient(pad + 350, pad + 110, 10, pad + 350, pad + 110, 160);
      glow.addColorStop(0, 'rgba(255, 250, 226, 0.85)');
      glow.addColorStop(1, 'rgba(255, 250, 226, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(pad, pad, photoW, photoH);

      // Floating mortarboard silhouettes tossed into the sky
      const caps = [
        { x: pad + 135, y: pad + 170, rot: -0.35, s: 0.9 },
        { x: pad + 255, y: pad + 125, rot: 0.22, s: 1.05 },
        { x: pad + 345, y: pad + 215, rot: 0.45, s: 0.82 },
        { x: pad + 195, y: pad + 260, rot: -0.18, s: 0.78 },
      ];
      caps.forEach((cap) => {
        ctx.save();
        ctx.translate(cap.x, cap.y);
        ctx.rotate(cap.rot);
        ctx.scale(cap.s, cap.s);
        ctx.fillStyle = '#1B3152';
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(42, 0);
        ctx.lineTo(0, 14);
        ctx.lineTo(-42, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-18, 4, 36, 14);
        ctx.strokeStyle = '#D4A84E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, 12, 26, 30);
        ctx.stroke();
        ctx.restore();
      });

      // Golden confetti dots
      const confColors = ['#D4A84E', '#FFFFFF', '#E68A73', '#1B3152'];
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = confColors[i % confColors.length];
        const cx = pad + ((i * 89 + 40) % (photoW - 40)) + 20;
        const cy = pad + ((i * 67 + 30) % (photoH - 60)) + 20;
        ctx.fillRect(cx, cy, 8, 5);
      }
    } else {
      const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
      sky.addColorStop(0, '#1E2C42');
      sky.addColorStop(0.65, '#334866');
      sky.addColorStop(1, '#1A2436');
      ctx.fillStyle = sky;
      ctx.fillRect(pad, pad, photoW, photoH);

      const rows = [pad + 85, pad + 145, pad + 205];
      rows.forEach((ry, rIdx) => {
        ctx.strokeStyle = 'rgba(240, 210, 155, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pad, ry - 15);
        ctx.quadraticCurveTo(pad + photoW / 2, ry + 26, pad + photoW, ry - 15);
        ctx.stroke();

        for (let i = 1; i <= 7; i++) {
          const t = i / 8;
          const bx = pad + t * photoW;
          const by = ry - 15 + 4 * t * (1 - t) * 41;
          const glow = ctx.createRadialGradient(bx, by, 2, bx, by, 26 + rIdx * 3);
          glow.addColorStop(0, 'rgba(255, 240, 195, 0.96)');
          glow.addColorStop(0.35, 'rgba(240, 195, 115, 0.48)');
          glow.addColorStop(1, 'rgba(240, 195, 115, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(bx, by, 28, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.fillStyle = '#EFE6D5';
      ctx.fillRect(pad + 55, pad + photoH - 64, photoW - 110, 6);

      const gx = pad + photoW * 0.5;
      const gy = pad + photoH - 172;
      ctx.fillStyle = '#111824';
      ctx.beginPath();
      ctx.arc(gx, gy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(gx - 38, gy - 18);
      ctx.lineTo(gx, gy - 32);
      ctx.lineTo(gx + 38, gy - 18);
      ctx.lineTo(gx, gy - 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(gx - 28, gy + 26);
      ctx.lineTo(gx + 28, gy + 26);
      ctx.lineTo(gx + 42, pad + photoH - 64);
      ctx.lineTo(gx - 42, pad + photoH - 64);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, photoW, photoH);

    ctx.fillStyle = '#2C2824';
    ctx.font = '500 34px "Dancing Script", "Cormorant Garamond", cursive';
    ctx.textAlign = 'center';
    ctx.fillText(milestone.caption, w / 2, h - 78);

    ctx.fillStyle = '#857C70';
    ctx.font = '500 15px "Be Vietnam Pro", sans-serif';
    ctx.fillText(milestone.year, w / 2, h - 38);
  };

  draw();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let loadedPhoto: HTMLImageElement | undefined;
  if (milestone.imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedPhoto = img;
      draw(loadedPhoto);
      texture.needsUpdate = true;
    };
    img.src = milestone.imageUrl;
  }

  if (typeof document !== 'undefined' && document.fonts) {
    void document.fonts.ready.then(() => {
      draw(loadedPhoto);
      texture.needsUpdate = true;
    });
  }

  return texture;
}

/**
 * Generates 3 soft multi-puff cumulus cloud textures (sunlit white tops + soft sky-blue undersides)
 * for 3D parallax drifting sky layers.
 */
export function createCloudTextures(): THREE.CanvasTexture[] {
  const variants: Array<Array<{ x: number; y: number; r: number; top?: boolean }>> = [
    // Wide gentle cumulus bank
    [
      { x: 140, y: 170, r: 66 },
      { x: 210, y: 142, r: 82, top: true },
      { x: 295, y: 138, r: 88, top: true },
      { x: 375, y: 162, r: 68 },
      { x: 255, y: 178, r: 78 },
    ],
    // Soft wispy drifting puff
    [
      { x: 165, y: 165, r: 62 },
      { x: 245, y: 145, r: 86, top: true },
      { x: 335, y: 158, r: 72 },
      { x: 260, y: 180, r: 70 },
    ],
    // Tall romantic sky puff
    [
      { x: 180, y: 175, r: 68 },
      { x: 255, y: 126, r: 92, top: true },
      { x: 338, y: 165, r: 74 },
      { x: 258, y: 185, r: 76 },
    ],
  ];

  return variants.map((puffs) => {
    const w = 512;
    const h = 320;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);

    // Subtle cool sky-blue belly shadow first
    puffs.forEach((p) => {
      const underGrad = ctx.createRadialGradient(p.x, p.y + 18, p.r * 0.1, p.x, p.y + 18, p.r * 1.08);
      underGrad.addColorStop(0, 'rgba(196, 222, 245, 0.34)');
      underGrad.addColorStop(0.6, 'rgba(205, 228, 248, 0.16)');
      underGrad.addColorStop(1, 'rgba(205, 228, 248, 0)');
      ctx.fillStyle = underGrad;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 18, p.r * 1.08, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bright sunlit pure-white cloud puffs on top
    puffs.forEach((p) => {
      const grad = ctx.createRadialGradient(
        p.x - p.r * 0.16,
        p.y - p.r * 0.22,
        p.r * 0.08,
        p.x,
        p.y,
        p.r
      );
      grad.addColorStop(0, p.top ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.8)');
      grad.addColorStop(0.55, 'rgba(252, 254, 255, 0.52)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  });
}

/**
 * Soft warm sunlit bokeh disc texture suited for light sky backgrounds.
 */
export function createBokehTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
  grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.24)');
  grad.addColorStop(0.84, 'rgba(255, 255, 255, 0.32)');
  grad.addColorStop(0.95, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a delicate crystalline 6-point snowflake sprite texture for the Winter season.
 */
export function createSnowflakeTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft icy outer glow
  const glow = ctx.createRadialGradient(c, c, 2, c, c, c * 0.85);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  glow.addColorStop(0.35, 'rgba(235, 246, 255, 0.5)');
  glow.addColorStop(1, 'rgba(235, 246, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Crisp 6-branch symmetrical crystal
  ctx.save();
  ctx.translate(c, c);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -40);
    ctx.stroke();

    // Small V-branches
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-10, -29);
    ctx.moveTo(0, -20);
    ctx.lineTo(10, -29);
    ctx.moveTo(0, -30);
    ctx.lineTo(-7, -37);
    ctx.moveTo(0, -30);
    ctx.lineTo(7, -37);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Golden specular glint starburst texture.
 */
export function createFlareTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const glow = ctx.createRadialGradient(c, c, 0, c, c, c * 0.85);
  glow.addColorStop(0, 'rgba(255, 248, 224, 0.95)');
  glow.addColorStop(0.22, 'rgba(232, 188, 102, 0.6)');
  glow.addColorStop(0.5, 'rgba(210, 160, 74, 0.16)');
  glow.addColorStop(1, 'rgba(210, 160, 74, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 2; i++) {
    ctx.rotate((Math.PI / 2) * i);
    const ray = ctx.createLinearGradient(-c * 0.9, 0, c * 0.9, 0);
    ray.addColorStop(0, 'rgba(232, 188, 102, 0)');
    ray.addColorStop(0.5, 'rgba(255, 244, 212, 0.85)');
    ray.addColorStop(1, 'rgba(232, 188, 102, 0)');
    ctx.fillStyle = ray;
    ctx.fillRect(-c * 0.9, -2.2, c * 1.8, 4.4);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
