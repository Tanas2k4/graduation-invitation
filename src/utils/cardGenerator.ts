import { GRADUATION_CONFIG } from '../data/graduationConfig';
import { applyPaperGrain, drawGuillocheBorder } from './canvas';

export type CardVariant = 'invite' | 'raincheck';

const CARD_W = 1080;
const CARD_H = 1520;

let cachedSignaturePromise: Promise<HTMLImageElement | null> | null = null;
let cachedWatermarkPromise: Promise<HTMLImageElement | null> | null = null;

function loadImageCached(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadSignatureImage(): Promise<HTMLImageElement | null> {
  if (!cachedSignaturePromise) {
    cachedSignaturePromise = loadImageCached('./signature-gold.png');
  }
  return cachedSignaturePromise;
}

function loadWatermarkImage(): Promise<HTMLImageElement | null> {
  if (!cachedWatermarkPromise) {
    cachedWatermarkPromise = loadImageCached('./hutech-watermark.webp');
  }
  return cachedWatermarkPromise;
}

/**
 * Draws subtle bright sky-ivory cotton paper backdrop + navy/gold double hairline frame
 * harmonized with the Sky-Blue & Academic Navy website theme.
 */
function drawSharedPaperBase(
  ctx: CanvasRenderingContext2D,
  watermarkImg?: HTMLImageElement | null
): void {
  // Soft morning-sky to porcelain-ivory gradient
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#EDF6FD');
  bg.addColorStop(0.24, '#F9FCFF');
  bg.addColorStop(0.75, '#FDFBF7');
  bg.addColorStop(1, '#F3F7FB');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle sunlit sky aura in upper corners
  const topGlow = ctx.createRadialGradient(CARD_W * 0.82, 130, 20, CARD_W * 0.82, 130, 420);
  topGlow.addColorStop(0, 'rgba(255, 240, 204, 0.42)');
  topGlow.addColorStop(1, 'rgba(255, 240, 204, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const leftSky = ctx.createRadialGradient(140, 180, 10, 140, 180, 380);
  leftSky.addColorStop(0, 'rgba(176, 216, 248, 0.34)');
  leftSky.addColorStop(1, 'rgba(176, 216, 248, 0)');
  ctx.fillStyle = leftSky;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  applyPaperGrain(ctx, CARD_W, CARD_H, 7);

  // Subtle decorative drifting cloud wisps near top
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  const drawSoftCloud = (cx: number, cy: number, scale: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 42 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 38 * scale, cy - 10 * scale, 52 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 80 * scale, cy + 4 * scale, 38 * scale, 0, Math.PI * 2);
    ctx.fill();
  };
  drawSoftCloud(110, 130, 0.9);
  drawSoftCloud(860, 175, 0.85);
  ctx.restore();

  // Subtle lithograph watermark of HUTECH building & pink blossoms shared with the opening card
  if (watermarkImg) {
    const wmW = CARD_W - 112;
    const wmH = wmW * (watermarkImg.naturalHeight / Math.max(1, watermarkImg.naturalWidth));
    ctx.save();
    ctx.globalAlpha = 0.19;
    ctx.drawImage(watermarkImg, 56, 658, wmW, wmH);
    ctx.restore();
  }

  // Ornate thin champagne-gold guilloché diploma border (matches opening card & HUTECH certificate)
  drawGuillocheBorder(ctx, CARD_W, CARD_H, { outerInset: 26, bandWidth: 30, period: 24 });
}

/**
 * Draws the personalized guest name centered above a dashed antique-gold rule.
 */
function drawGuestNameBlock(
  ctx: CanvasRenderingContext2D,
  guestName: string,
  nameY: number,
  lineY: number
): string {
  const displayName = guestName.trim() || 'Người bạn thân mến';
  const nameFontSize = displayName.length > 22 ? 66 : 82;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1B3152';
  ctx.font = `italic 600 ${nameFontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(displayName, CARD_W / 2, nameY);

  ctx.save();
  ctx.strokeStyle = 'rgba(166, 124, 46, 0.7)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(235, lineY);
  ctx.lineTo(CARD_W - 235, lineY);
  ctx.stroke();
  ctx.restore();

  return displayName;
}

/**
 * Hand-drawn clinking cheers glasses sketch for the Raincheck ("Nhậu") card.
 */
function drawCheersSketch(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#1B3152';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawGlass = (ox: number, oy: number, rot: number) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rot);

    // Beer mug body
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-18, -28, 36, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Warm golden beverage fill
    ctx.fillStyle = 'rgba(222, 174, 78, 0.35)';
    ctx.fillRect(-15, -10, 30, 31);

    // Foam top
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-9, -27, 9, Math.PI, 0);
    ctx.arc(2, -30, 10, Math.PI, 0);
    ctx.arc(11, -27, 8, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Handle
    ctx.beginPath();
    ctx.moveTo(18, -14);
    ctx.quadraticCurveTo(32, -14, 32, 0);
    ctx.quadraticCurveTo(32, 14, 18, 14);
    ctx.stroke();

    ctx.restore();
  };

  drawGlass(-22, 4, -0.22);
  ctx.save();
  ctx.scale(-1, 1);
  drawGlass(-22, 4, -0.22);
  ctx.restore();

  // Sparkle lines above clink
  ctx.strokeStyle = '#B08535';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(0, -56);
  ctx.moveTo(-14, -36);
  ctx.lineTo(-24, -48);
  ctx.moveTo(14, -36);
  ctx.lineTo(24, -48);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a crisp 4-point sparkle star.
 */
function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
  ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
  ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
  ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a hand-drawn organic double highlight circle around the ceremony date (16).
 */
function drawHandDrawnCircle(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save();
  ctx.strokeStyle = '#C84B39';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';

  // First slightly organic loop
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 40, -0.1, 0, Math.PI * 1.92);
  ctx.stroke();

  // Second overlapping fine loop
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy - 2, 49, 42, 0.08, 0.35, Math.PI * 2.15);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a large Academic-Navy & Antique-Gold graduation mortarboard cap perched
 * directly OVER the outer top-right corner (cornerX, cornerY) of the paper card.
 */
function drawOuterCornerGraduationCap(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(scale, scale);

  // Soft realistic drop shadow cast onto the paper corner
  ctx.save();
  ctx.rotate(0.56);
  ctx.shadowColor = 'rgba(20, 38, 66, 0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = -6;
  ctx.shadowOffsetY = 12;

  // Fitted skullcap hugging the outer 90-degree corner of the paper
  ctx.fillStyle = '#192E4E';
  ctx.beginPath();
  ctx.moveTo(-66, 6);
  ctx.lineTo(-56, 60);
  ctx.quadraticCurveTo(0, 82, 56, 60);
  ctx.lineTo(66, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Cap rotated jauntily astride the top-right paper corner
  ctx.save();
  ctx.rotate(0.56);

  // Gold band along bottom rim of crown
  ctx.strokeStyle = '#D4AA52';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-56, 55);
  ctx.quadraticCurveTo(0, 76, 56, 55);
  ctx.stroke();

  // Large diamond mortarboard top plate with subtle depth gradient
  const boardGrad = ctx.createLinearGradient(-124, -48, 124, 48);
  boardGrad.addColorStop(0, '#2B4B78');
  boardGrad.addColorStop(0.5, '#1B3152');
  boardGrad.addColorStop(1, '#101F36');

  ctx.fillStyle = boardGrad;
  ctx.strokeStyle = '#DFB864';
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(126, 0);
  ctx.lineTo(0, 44);
  ctx.lineTo(-126, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle top facet highlight line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-110, 0);
  ctx.lineTo(0, -40);
  ctx.lineTo(110, 0);
  ctx.stroke();

  // Gold center button
  ctx.fillStyle = '#ECC775';
  ctx.beginPath();
  ctx.arc(0, -2, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gold tassel cord hanging naturally downward by gravity along the right outer edge of the paper
  ctx.save();
  ctx.strokeStyle = '#C99B3E';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -2);
  ctx.quadraticCurveTo(72, 16, 86, 62);
  ctx.quadraticCurveTo(96, 108, 86, 160);
  ctx.stroke();

  // Tassel knot
  ctx.fillStyle = '#DFB55B';
  ctx.beginPath();
  ctx.arc(86, 162, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Tassel golden fringe threads
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(86, 168);
  ctx.lineTo(74, 206);
  ctx.moveTo(86, 168);
  ctx.lineTo(82, 210);
  ctx.moveTo(86, 168);
  ctx.lineTo(90, 209);
  ctx.moveTo(86, 168);
  ctx.lineTo(98, 204);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws the personalized Graduation Invitation Card (matching uploaded reference style + sky/navy theme).
 */
function renderInviteCard(
  ctx: CanvasRenderingContext2D,
  guestName: string,
  signatureImg: HTMLImageElement | null,
  watermarkImg: HTMLImageElement | null
): void {
  drawSharedPaperBase(ctx, watermarkImg);

  ctx.textAlign = 'center';

  // Top Script Title: "Graduation"
  ctx.fillStyle = '#1B3152';
  ctx.font = '500 132px "Dancing Script", "Cormorant Garamond", cursive';
  ctx.fillText('Graduation', CARD_W / 2, 232);

  // Cleanly centered Serif Sub-Title: "INVITATION" with gold sparkle inside O
  ctx.fillStyle = '#131E2B';
  ctx.font = '400 76px "Cormorant Garamond", Georgia, serif';
  const leftPart = 'INVITATI';
  const rightPart = 'N';
  const leftW = ctx.measureText(leftPart).width;
  const rightW = ctx.measureText(rightPart).width;
  const oGap = 62;
  const totalTitleW = leftW + oGap + rightW;
  const titleStartX = (CARD_W - totalTitleW) / 2;

  ctx.textAlign = 'left';
  ctx.fillText(leftPart, titleStartX, 326);
  ctx.fillText(rightPart, titleStartX + leftW + oGap, 326);

  const oX = titleStartX + leftW + oGap / 2;
  const oY = 301;
  ctx.strokeStyle = '#131E2B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(oX, oY, 24, 0, Math.PI * 2);
  ctx.stroke();
  drawSparkle(ctx, oX, oY, 13, '#B08535');

  ctx.textAlign = 'center';

  // Warm invitation line
  ctx.fillStyle = '#2C3E52';
  ctx.font = '400 32px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Sẽ rất tuyệt nếu những bức ảnh thanh xuân', CARD_W / 2, 428);
  ctx.fillText('của mình có sự góp mặt của', CARD_W / 2, 474);

  drawGuestNameBlock(ctx, guestName, 576, 600);

  // =========================================================================
  // JANUARY 2027 CALENDAR (Jan 1 = Friday / TH6, Jan 16 = Saturday / TH7)
  // =========================================================================
  const calLeft = 148;
  const calRight = CARD_W - 148;
  const calWidth = calRight - calLeft;
  const colStep = calWidth / 6;

  // Month label (thin italic serif — right aligned)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1B3152';
  ctx.font = 'italic 300 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Tháng 1', calRight, 708);

  // Day-of-week headers
  const headers = ['TH2', 'TH3', 'TH4', 'TH5', 'TH6', 'TH7', 'CN'];
  ctx.textAlign = 'center';
  headers.forEach((hLabel, colIdx) => {
    const x = calLeft + colIdx * colStep;
    ctx.fillStyle = colIdx === 6 ? '#C84B39' : '#1B3152';
    ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText(hLabel, x, 782);
  });

  // Subtle horizontal rule under weekdays
  ctx.strokeStyle = 'rgba(27, 49, 82, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(calLeft - 24, 804);
  ctx.lineTo(calRight + 24, 804);
  ctx.stroke();

  // Calendar days: Jan 1, 2027 starts at col index 4 (TH6)
  const startCol = 4;
  const totalDays = 31;
  const rowStartY = 864;
  const rowHeight = 82;

  for (let day = 1; day <= totalDays; day++) {
    const idx = startCol + (day - 1);
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const x = calLeft + col * colStep;
    const y = rowStartY + row * rowHeight;

    const isEventDay = day === 16;
    const isSunday = col === 6;

    if (isEventDay) {
      drawHandDrawnCircle(ctx, x, y - 10);
      ctx.fillStyle = '#C84B39';
      ctx.font = '700 36px "Be Vietnam Pro", sans-serif';
      ctx.fillText(String(day), x, y);
    } else {
      ctx.fillStyle = isSunday ? '#C84B39' : '#1E2D3D';
      ctx.font = '400 32px "Be Vietnam Pro", sans-serif';
      ctx.fillText(String(day), x, y);
    }
  }

  // Subtle divider above footer info
  ctx.strokeStyle = 'rgba(166, 124, 46, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(96, 1272);
  ctx.lineTo(CARD_W - 96, 1272);
  ctx.stroke();

  // Bottom Split Info Row (Clean 3-line left / balanced right — no venue sub-text, no FB/phone)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1B3152';
  ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Vào lúc 10:30', 98, 1336);

  ctx.fillStyle = '#3B4D61';
  ctx.font = '400 25px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Ngày 16, tháng 01, năm 2027', 98, 1378);
  ctx.fillText(GRADUATION_CONFIG.university, 98, 1418);

  ctx.textAlign = 'right';
  if (signatureImg) {
    const sigH = 84;
    const sigW = sigH * (signatureImg.naturalWidth / Math.max(1, signatureImg.naturalHeight));
    ctx.drawImage(signatureImg, CARD_W - 98 - sigW, 1284, sigW, sigH);
  } else {
    ctx.fillStyle = '#A67C2E';
    ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TÂN KỸ SƯ', CARD_W - 98, 1352);
  }

  ctx.fillStyle = '#1B3152';
  ctx.font = 'italic 600 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.graduateName, CARD_W - 98, 1414);
}

/**
 * Draws the matching "Thank You & Raincheck / Hẹn Nhậu" Letter Card for guests who can't make it.
 */
function renderRaincheckCard(
  ctx: CanvasRenderingContext2D,
  guestName: string,
  watermarkImg: HTMLImageElement | null
): void {
  drawSharedPaperBase(ctx, watermarkImg);

  ctx.textAlign = 'center';

  // Flowing script header
  ctx.fillStyle = '#1B3152';
  ctx.font = '500 124px "Dancing Script", "Cormorant Garamond", cursive';
  ctx.fillText('Thank You', CARD_W / 2, 232);

  // Serif subtitle + clinking cheers glasses sketch
  ctx.fillStyle = '#A67C2E';
  ctx.font = '500 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('HẸN MỘT KÈO THẬT SỚM', CARD_W / 2, 294);

  drawCheersSketch(ctx, CARD_W / 2, 396);

  // Personalized Guest Name
  ctx.fillStyle = '#4A5D72';
  ctx.font = '400 28px "Be Vietnam Pro", sans-serif';
  ctx.fillText('Thân gửi người bạn tuyệt vời', CARD_W / 2, 502);

  const displayName = drawGuestNameBlock(ctx, guestName, 594, 618);

  // Warm, friendly letter copy (natural phrasing, no dashes)
  ctx.fillStyle = '#243548';
  ctx.font = 'italic 400 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('“Tiếc quá vì ngày 16/01/2027 chúng mình lỡ mất một tấm hình', CARD_W / 2, 692);
  ctx.fillText('kỷ niệm cùng nhau tại sân E4, nhưng cảm ơn bạn thật nhiều', CARD_W / 2, 742);
  ctx.fillText('vì đã luôn đồng hành và gửi lời chúc tốt đẹp đến mình!”', CARD_W / 2, 792);

  // Subtle thin gold divider separating the letter from the natural raincheck promise
  ctx.strokeStyle = 'rgba(166, 124, 46, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(CARD_W / 2 - 70, 846);
  ctx.lineTo(CARD_W / 2 + 70, 846);
  ctx.stroke();

  // =========================================================================
  // NATURAL BORDERLESS "PHIẾU NHẬN KÈO NHẬU" SECTION (flows directly on paper)
  // =========================================================================
  const sectionY = 930;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#A67C2E';
  ctx.font = 'italic 600 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Phiếu nhận kèo nhậu', CARD_W / 2, sectionY);

  // Clean natural typographic rows (aligned label column + value column, no box, no dashes)
  const labelX = 148;
  const valueX = 352;
  const rows: Array<{ label: string; value: string; accent?: boolean }> = [
    { label: 'Người giữ phiếu', value: displayName },
    { label: 'Thời gian', value: 'Một ngày đẹp trời gần nhất sau 16/01/2027' },
    { label: 'Địa điểm', value: 'Tùy bạn chọn, miễn là cụng ly hết mình!' },
    { label: 'Hiệu lực', value: 'Vô thời hạn, không chấp nhận hủy kèo', accent: true },
  ];

  ctx.textAlign = 'left';
  rows.forEach((row, idx) => {
    const ry = sectionY + 76 + idx * 52;
    ctx.fillStyle = '#738598';
    ctx.font = '400 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText(row.label, labelX, ry);

    ctx.fillStyle = row.accent ? '#A67C2E' : '#1B3152';
    ctx.font = row.accent ? '600 23px "Be Vietnam Pro", sans-serif' : '500 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText(row.value, valueX, ry);
  });

  // Organic red circular ink stamp resting naturally near bottom-right of the note
  ctx.save();
  ctx.translate(CARD_W - 178, sectionY + 232);
  ctx.rotate(-0.2);
  ctx.strokeStyle = 'rgba(200, 75, 57, 0.76)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, 55, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(200, 75, 57, 0.84)';
  ctx.textAlign = 'center';
  ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
  ctx.fillText('ĐÃ CHỐT KÈO', 0, -8);
  ctx.font = 'italic 700 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Trần Tấn', 0, 20);
  ctx.restore();

  // Footer signature row
  ctx.strokeStyle = 'rgba(166, 124, 46, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(96, 1298);
  ctx.lineTo(CARD_W - 96, 1298);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#3B4D61';
  ctx.font = 'italic 500 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Hẹn sớm gặp nhau nâng ly ăn mừng nhé!', CARD_W - 98, 1356);

  ctx.fillStyle = '#1B3152';
  ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(GRADUATION_CONFIG.graduateName, CARD_W - 98, 1412);
}

async function renderCardToCanvas(
  guestName: string,
  variant: CardVariant
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;

  const watermarkImg = await loadWatermarkImage();
  if (variant === 'invite') {
    const signatureImg = await loadSignatureImage();
    renderInviteCard(ctx, guestName, signatureImg, watermarkImg);
  } else {
    renderRaincheckCard(ctx, guestName, watermarkImg);
  }

  return canvas;
}

/**
 * Generates a high-resolution (1080×1520) PNG Data URL for clean on-screen preview.
 */
export async function generatePersonalizedCardPng(
  guestName: string,
  variant: CardVariant
): Promise<string> {
  const canvas = await renderCardToCanvas(guestName, variant);
  return canvas.toDataURL('image/png', 1.0);
}

/**
 * Generates the downloadable PNG: for 'invite', mounts the card on a soft sky canvas
 * with the big graduation cap perched overhanging the outer top-right corner of the paper!
 */
export async function generateDownloadableCardPng(
  guestName: string,
  variant: CardVariant
): Promise<string> {
  const cardCanvas = await renderCardToCanvas(guestName, variant);

  if (variant === 'raincheck') {
    return cardCanvas.toDataURL('image/png', 1.0);
  }

  // Soft sky-padded export canvas so the overhanging graduation cap is never clipped
  const padX = 155;
  const padTop = 148;
  const padBottom = 90;
  const outW = CARD_W + padX * 2;
  const outH = CARD_H + padTop + padBottom;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext('2d')!;

  const skyBg = ctx.createLinearGradient(0, 0, 0, outH);
  skyBg.addColorStop(0, '#CBE4F8');
  skyBg.addColorStop(0.55, '#E9F3FC');
  skyBg.addColorStop(1, '#F7FBFF');
  ctx.fillStyle = skyBg;
  ctx.fillRect(0, 0, outW, outH);

  // Soft shadow behind the paper card
  ctx.save();
  ctx.shadowColor = 'rgba(27, 49, 82, 0.18)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 18;
  ctx.drawImage(cardCanvas, padX, padTop);
  ctx.restore();

  // Draw the large graduation cap centered directly over the outer top-right paper corner
  drawOuterCornerGraduationCap(ctx, padX + CARD_W + 4, padTop + 4, 1.08);

  return outCanvas.toDataURL('image/png', 1.0);
}

/**
 * Converts Vietnamese name to clean filename slug (e.g. "Nguyễn Văn A" -> "nguyen-van-a").
 */
export function slugifyFilename(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'ban-than'
  );
}
