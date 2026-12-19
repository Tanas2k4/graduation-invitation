import * as THREE from 'three';
import { GRADUATION_CONFIG, MilestoneItem } from '../data/graduationConfig';

/**
 * Generates a subtle luxury cotton paper texture with fine grain and warm shading.
 */
export function createPaperTexture(baseHex: string, grainStrength = 10): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle paper vignette
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.45, size * 0.1, size * 0.5, size * 0.5, size * 0.78);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.09)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine organic paper grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * grainStrength;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a detailed embossed wax seal texture + bump map.
 */
export function createWaxSealTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = size;
  mapCanvas.height = size;
  const ctx = mapCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Crimson wax base
  const radGrad = ctx.createRadialGradient(cx - 35, cy - 35, 18, cx, cy, size * 0.48);
  radGrad.addColorStop(0, '#D95353');
  radGrad.addColorStop(0.55, '#B83336');
  radGrad.addColorStop(0.85, '#8F2124');
  radGrad.addColorStop(1, '#6E1619');
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  // Embossed inner ridge
  ctx.strokeStyle = 'rgba(255, 175, 165, 0.35)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(65, 10, 12, 0.5)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.315, 0, Math.PI * 2);
  ctx.stroke();

  // Laurel arc inside seal
  ctx.strokeStyle = 'rgba(248, 200, 180, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.24, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.24, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();

  // Monogram text embossed in center
  ctx.fillStyle = 'rgba(255, 212, 198, 0.48)';
  ctx.font = 'italic 600 92px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MA', cx, cy + 4);

  // Bump map for 3D embossed relief
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Raised outer rim
  bCtx.strokeStyle = '#ffffff';
  bCtx.lineWidth = 34;
  bCtx.beginPath();
  bCtx.arc(cx, cy, size * 0.41, 0, Math.PI * 2);
  bCtx.stroke();

  // Recessed stamp center
  bCtx.fillStyle = '#484848';
  bCtx.beginPath();
  bCtx.arc(cx, cy, size * 0.33, 0, Math.PI * 2);
  bCtx.fill();

  // Raised monogram
  bCtx.fillStyle = '#e0e0e0';
  bCtx.font = 'italic 600 92px "Cormorant Garamond", Georgia, serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('MA', cx, cy + 4);

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  return { map, bumpMap };
}

/**
 * Renders the formal cream & gold graduation invitation card texture for the 3D emerging card.
 */
export function createInvitationCardTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 1040;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm ivory paper background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#FBF7EE');
  bg.addColorStop(0.5, '#F5EFE2');
  bg.addColorStop(1, '#EFE7D6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Fine gold outer frame
  ctx.strokeStyle = 'rgba(189, 152, 92, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(38, 38, w - 76, h - 76);

  // Inner thin hairline
  ctx.strokeStyle = 'rgba(189, 152, 92, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  // Corner gold dots
  const corners = [
    [38, 38],
    [w - 38, 38],
    [38, h - 38],
    [w - 38, h - 38],
  ];
  ctx.fillStyle = '#C49E5A';
  corners.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top ornamental laurel branch
  ctx.save();
  ctx.translate(w / 2, 138);
  ctx.strokeStyle = '#B89250';
  ctx.fillStyle = '#B89250';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-78, 4);
  ctx.quadraticCurveTo(0, -10, 78, 4);
  ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const lx = i * 20;
    const dir = i < 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(lx, -8, 9, 4, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(lx - dir * 4, 10, 8, 3.5, -dir * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Header eyebrow
  ctx.fillStyle = '#7C6D58';
  ctx.font = '500 18px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TRÂN TRỌNG KÍNH MỜI · ' + GRADUATION_CONFIG.classYear, w / 2, 224);

  // Graduate Name in editorial italic serif
  ctx.fillStyle = '#B28842';
  ctx.font = 'italic 400 88px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.shortName, w / 2, 345);

  // Degree subtitle
  ctx.fillStyle = '#6A5B47';
  ctx.font = 'italic 400 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.degree, w / 2, 412);

  // Thin divider
  ctx.strokeStyle = 'rgba(189, 152, 92, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 70, 466);
  ctx.lineTo(w / 2 + 70, 466);
  ctx.stroke();

  // Body lines
  ctx.fillStyle = '#5D5244';
  ctx.font = '400 17px "Be Vietnam Pro", sans-serif';
  ctx.fillText('ĐẾN THAM DỰ BUỔI LỄ TỐT NGHIỆP ĐẠI HỌC', w / 2, 535);
  ctx.fillText('VÀ CÙNG LƯU GIỮ KHOẢNH KHẮC ĐÁNG NHỚ NÀY', w / 2, 566);

  // Date
  ctx.fillStyle = '#2B241C';
  ctx.font = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.dateDisplayFull, w / 2, 660);

  ctx.fillStyle = '#7C6D58';
  ctx.font = '500 20px "Be Vietnam Pro", sans-serif';
  ctx.fillText(GRADUATION_CONFIG.timeDisplay, w / 2, 712);

  // Venue
  ctx.fillStyle = '#3D3428';
  ctx.font = 'italic 500 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.venueShort, w / 2, 795);

  ctx.fillStyle = '#7C6D58';
  ctx.font = '400 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText('TP. Hồ Chí Minh', w / 2, 834);

  // Footer note
  ctx.fillStyle = '#9B8970';
  ctx.font = '400 15px "Be Vietnam Pro", sans-serif';
  ctx.fillText('XIN VUI LÒNG PHẢN HỒI TRƯỚC ' + GRADUATION_CONFIG.rsvpDeadline.toUpperCase(), w / 2, 945);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates crisp minimalist illustrated Polaroid textures inspired by the video's 3D story tunnel.
 */
export function createPolaroidTexture(milestone: MilestoneItem): THREE.CanvasTexture {
  const w = 512;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Polaroid warm off-white paper frame
  const frameGrad = ctx.createLinearGradient(0, 0, w, h);
  frameGrad.addColorStop(0, '#F7F3EA');
  frameGrad.addColorStop(1, '#EBE4D5');
  ctx.fillStyle = frameGrad;
  ctx.fillRect(0, 0, w, h);

  // Photo inset bounds
  const pad = 28;
  const photoW = w - pad * 2;
  const photoH = 445;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, photoW, photoH);
  ctx.clip();

  if (milestone.illustration === 'campus-rain') {
    // Moody indigo-charcoal rainy evening with shared umbrella silhouette
    const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
    sky.addColorStop(0, '#30343C');
    sky.addColorStop(0.65, '#4A4E55');
    sky.addColorStop(1, '#26282E');
    ctx.fillStyle = sky;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Subtle rain streaks
    ctx.strokeStyle = 'rgba(220, 226, 238, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 65; i++) {
      const rx = pad + Math.random() * photoW;
      const ry = pad + Math.random() * (photoH - 60);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 26);
      ctx.stroke();
    }

    // Soft glowing streetlamp halo
    const lamp = ctx.createRadialGradient(pad + photoW * 0.5, pad + photoH * 0.54, 15, pad + photoW * 0.5, pad + photoH * 0.54, 180);
    lamp.addColorStop(0, 'rgba(246, 224, 178, 0.25)');
    lamp.addColorStop(1, 'rgba(246, 224, 178, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Umbrella dome
    const ux = pad + photoW * 0.5;
    const uy = pad + photoH * 0.52;
    ctx.fillStyle = '#181A1E';
    ctx.beginPath();
    ctx.arc(ux, uy, 118, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Umbrella handle
    ctx.strokeStyle = '#181A1E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ux, uy - 128);
    ctx.lineTo(ux, uy + 82);
    ctx.stroke();

    // Two silhouetted students under umbrella
    ctx.fillStyle = '#1E2024';
    // Figure 1
    ctx.beginPath();
    ctx.arc(ux - 28, uy + 52, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(ux - 54, uy + 80, 52, 130, 24);
    ctx.fill();

    // Figure 2
    ctx.beginPath();
    ctx.arc(ux + 28, uy + 60, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(ux + 4, uy + 86, 48, 124, 22);
    ctx.fill();
  } else if (milestone.illustration === 'library-night') {
    // Warm vintage amber dusk & commuter train / campus bridge (inspired by polaroid #2)
    const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
    sky.addColorStop(0, '#F6E2BD');
    sky.addColorStop(0.55, '#E4BA86');
    sky.addColorStop(1, '#583A2E');
    ctx.fillStyle = sky;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Overhead electric lines & poles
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

    // Train cars silhouette
    const trainY = pad + 215;
    ctx.fillStyle = '#4B3227';
    ctx.fillRect(pad, trainY, photoW, 75);
    // Warm glowing windows
    ctx.fillStyle = '#F8E7BE';
    for (let x = pad + 18; x < pad + photoW - 20; x += 48) {
      ctx.fillRect(x, trainY + 14, 30, 32);
    }

    // Lower bridge/platform
    ctx.fillStyle = '#332018';
    ctx.fillRect(pad, trainY + 75, photoW, photoH - (trainY - pad) - 75);
  } else if (milestone.illustration === 'hill-friends') {
    // Golden hour hill & olive/banyan tree silhouette (inspired by polaroid #3)
    const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
    sky.addColorStop(0, '#F5E7C9');
    sky.addColorStop(0.55, '#DFC493');
    sky.addColorStop(1, '#9E855B');
    ctx.fillStyle = sky;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Sun glow
    const sun = ctx.createRadialGradient(pad + photoW * 0.72, pad + 120, 10, pad + photoW * 0.72, pad + 120, 140);
    sun.addColorStop(0, 'rgba(255, 249, 232, 0.75)');
    sun.addColorStop(1, 'rgba(255, 249, 232, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Rolling golden-sage hill
    ctx.fillStyle = '#8F8258';
    ctx.beginPath();
    ctx.ellipse(pad + photoW * 0.5, pad + photoH + 45, photoW * 0.85, 220, 0, Math.PI, 0);
    ctx.fill();

    // Tree trunk & canopy
    const tx = pad + photoW * 0.42;
    const ty = pad + 285;
    ctx.fillStyle = '#544935';
    ctx.fillRect(tx - 12, ty - 65, 24, 90);
    ctx.beginPath();
    ctx.arc(tx, ty - 95, 76, 0, Math.PI * 2);
    ctx.arc(tx - 58, ty - 75, 52, 0, Math.PI * 2);
    ctx.arc(tx + 60, ty - 72, 54, 0, Math.PI * 2);
    ctx.fill();

    // Two silhouettes standing on the hill
    ctx.fillStyle = '#3C3426';
    ctx.fillRect(pad + photoW * 0.58, pad + 262, 16, 48);
    ctx.beginPath();
    ctx.arc(pad + photoW * 0.58 + 8, pad + 252, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(pad + photoW * 0.64, pad + 266, 15, 44);
    ctx.beginPath();
    ctx.arc(pad + photoW * 0.64 + 7.5, pad + 256, 7.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Festive dark twilight celebration under warm string lights (inspired by polaroid #4)
    const sky = ctx.createLinearGradient(0, pad, 0, pad + photoH);
    sky.addColorStop(0, '#2A231E');
    sky.addColorStop(0.65, '#46392E');
    sky.addColorStop(1, '#221C17');
    ctx.fillStyle = sky;
    ctx.fillRect(pad, pad, photoW, photoH);

    // Hanging fairy string lights (3 rows)
    const rows = [pad + 85, pad + 145, pad + 205];
    rows.forEach((ry, rIdx) => {
      ctx.strokeStyle = 'rgba(230, 200, 150, 0.35)';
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
        glow.addColorStop(0, 'rgba(255, 236, 185, 0.95)');
        glow.addColorStop(0.35, 'rgba(240, 195, 115, 0.45)');
        glow.addColorStop(1, 'rgba(240, 195, 115, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bx, by, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Stage floor line
    ctx.fillStyle = '#EFE6D5';
    ctx.fillRect(pad + 55, pad + photoH - 64, photoW - 110, 6);

    // Graduate silhouette with mortarboard celebrating
    const gx = pad + photoW * 0.5;
    const gy = pad + photoH - 172;
    ctx.fillStyle = '#1D1815';
    ctx.beginPath();
    ctx.arc(gx, gy, 22, 0, Math.PI * 2);
    ctx.fill();
    // Mortarboard silhouette
    ctx.beginPath();
    ctx.moveTo(gx - 38, gy - 18);
    ctx.lineTo(gx, gy - 32);
    ctx.lineTo(gx + 38, gy - 18);
    ctx.lineTo(gx, gy - 6);
    ctx.closePath();
    ctx.fill();
    // Gown body
    ctx.beginPath();
    ctx.moveTo(gx - 28, gy + 26);
    ctx.lineTo(gx + 28, gy + 26);
    ctx.lineTo(gx + 42, pad + photoH - 64);
    ctx.lineTo(gx - 42, pad + photoH - 64);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // Subtle inset photo border
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, photoW, photoH);

  // Handwritten Polaroid caption
  ctx.fillStyle = '#4A4035';
  ctx.font = '500 34px "Dancing Script", "Cormorant Garamond", cursive';
  ctx.textAlign = 'center';
  ctx.fillText(milestone.caption, w / 2, h - 78);

  ctx.fillStyle = '#8C7E6D';
  ctx.font = '500 15px "Be Vietnam Pro", sans-serif';
  ctx.fillText(milestone.year, w / 2, h - 38);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft cinema bokeh sprite texture.
 */
export function createBokehTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(0.86, 'rgba(255, 255, 255, 0.34)');
  grad.addColorStop(0.95, 'rgba(255, 255, 255, 0.08)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Golden light flare starburst texture for specular glint on the 3D centerpiece.
 */
export function createFlareTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const glow = ctx.createRadialGradient(c, c, 0, c, c, c * 0.85);
  glow.addColorStop(0, 'rgba(255, 252, 238, 1)');
  glow.addColorStop(0.16, 'rgba(255, 224, 152, 0.72)');
  glow.addColorStop(0.45, 'rgba(235, 180, 90, 0.18)');
  glow.addColorStop(1, 'rgba(235, 180, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Subtle cross rays
  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 2; i++) {
    ctx.rotate((Math.PI / 2) * i);
    const ray = ctx.createLinearGradient(-c * 0.9, 0, c * 0.9, 0);
    ray.addColorStop(0, 'rgba(255, 240, 200, 0)');
    ray.addColorStop(0.5, 'rgba(255, 248, 225, 0.85)');
    ray.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = ray;
    ctx.fillRect(-c * 0.9, -2, c * 1.8, 4);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
