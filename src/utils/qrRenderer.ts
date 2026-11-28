import QRCode from 'qrcode';
import { BUILTIN_EMBLEMS } from '../data/presets';
import {
  EyeCenterShape,
  EyeFrameShape,
  GradientDirection,
  QrDesignConfig,
  QrRenderMetrics,
} from '../types/qr';
import { normalizeUrlInput } from './color';

const loadedImageCache = new Map<string, HTMLImageElement>();

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  const cached = loadedImageCache.get(dataUrl);
  if (cached && cached.complete) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      loadedImageCache.set(dataUrl, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

function getEffectivePayload(url: string): string {
  const normalized = normalizeUrlInput(url);
  return normalized || 'https://example.com';
}

export function computeQrMatrix(config: QrDesignConfig) {
  const payload = getEffectivePayload(config.url);
  const qr = QRCode.create(payload, {
    errorCorrectionLevel: config.errorCorrection,
  });
  return {
    qr,
    payload,
    size: qr.modules.size,
    version: qr.version,
  };
}

function isFinderModule(row: number, col: number, n: number): boolean {
  const topLeft = row < 7 && col < 7;
  const topRight = row < 7 && col >= n - 7;
  const bottomLeft = row >= n - 7 && col < 7;
  return topLeft || topRight || bottomLeft;
}

function addRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: [number, number, number, number]
) {
  const [tl, tr, br, bl] = radii;
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  else ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - br);
  if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  else ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + bl, y + h);
  if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  else ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + tl);
  if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
  else ctx.lineTo(x, y);
  ctx.closePath();
}

function getEyeRadii(shape: EyeFrameShape, size: number): [number, number, number, number] {
  switch (shape) {
    case 'square':
      return [0, 0, 0, 0];
    case 'rounded': {
      const r = size * 0.24;
      return [r, r, r, r];
    }
    case 'circle': {
      const r = size * 0.5;
      return [r, r, r, r];
    }
    case 'leaf': {
      const r = size * 0.34;
      return [r, 0, r, 0];
    }
  }
}

function drawEyeFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  shape: EyeFrameShape,
  fillStyle: string | CanvasGradient
) {
  const outerSize = cell * 7;
  const innerSize = cell * 5;
  const innerX = x + cell;
  const innerY = y + cell;

  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.beginPath();

  if (shape === 'circle') {
    const cx = x + outerSize / 2;
    const cy = y + outerSize / 2;
    ctx.arc(cx, cy, outerSize / 2, 0, Math.PI * 2, false);
    ctx.moveTo(cx + innerSize / 2, cy);
    ctx.arc(cx, cy, innerSize / 2, 0, Math.PI * 2, true);
  } else {
    const outerRadii = getEyeRadii(shape, outerSize);
    const innerRadii = getEyeRadii(shape, innerSize).map((r) => Math.max(0, r * 0.72)) as [
      number,
      number,
      number,
      number,
    ];
    addRoundedRectPath(ctx, x, y, outerSize, outerSize, outerRadii);
    addRoundedRectPath(ctx, innerX, innerY, innerSize, innerSize, innerRadii);
  }

  ctx.fill('evenodd');
  ctx.restore();
}

function drawEyeCenter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  shape: EyeCenterShape,
  fillStyle: string | CanvasGradient
) {
  const cx0 = x + cell * 2;
  const cy0 = y + cell * 2;
  const size = cell * 3;
  const centerX = cx0 + size / 2;
  const centerY = cy0 + size / 2;

  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.beginPath();

  if (shape === 'dot') {
    ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
  } else if (shape === 'diamond') {
    ctx.moveTo(centerX, cy0);
    ctx.lineTo(cx0 + size, centerY);
    ctx.lineTo(centerX, cy0 + size);
    ctx.lineTo(cx0, centerY);
    ctx.closePath();
  } else if (shape === 'rounded') {
    const r = size * 0.28;
    addRoundedRectPath(ctx, cx0, cy0, size, size, [r, r, r, r]);
  } else {
    ctx.rect(cx0, cy0, size, size);
  }

  ctx.fill();
  ctx.restore();
}

function createForegroundFill(
  ctx: CanvasRenderingContext2D,
  config: QrDesignConfig,
  x: number,
  y: number,
  size: number
): string | CanvasGradient {
  if (!config.useGradient) {
    return config.fgColor;
  }

  let grad: CanvasGradient;
  const dir: GradientDirection = config.gradientDirection;

  if (dir === 'radial') {
    const cx = x + size / 2;
    const cy = y + size / 2;
    grad = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.7);
  } else if (dir === 'vertical') {
    grad = ctx.createLinearGradient(x, y, x, y + size);
  } else if (dir === 'horizontal') {
    grad = ctx.createLinearGradient(x, y, x + size, y);
  } else {
    grad = ctx.createLinearGradient(x, y, x + size, y + size);
  }

  grad.addColorStop(0, config.fgColor);
  grad.addColorStop(1, config.fgGradientColor);
  return grad;
}

export function computeCanvasDimensions(
  config: QrDesignConfig,
  targetWidthPx: number
): { width: number; height: number } {
  if (config.frameStyle === 'bottom-label' || config.frameStyle === 'card') {
    return {
      width: targetWidthPx,
      height: Math.round(targetWidthPx * 1.16),
    };
  }
  if (config.frameStyle === 'border' && config.frameCaption.trim().length > 0) {
    return {
      width: targetWidthPx,
      height: Math.round(targetWidthPx * 1.11),
    };
  }
  return {
    width: targetWidthPx,
    height: targetWidthPx,
  };
}

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  config: QrDesignConfig,
  targetWidthPx: number
): Promise<QrRenderMetrics> {
  const { qr, payload, size: n, version } = computeQrMatrix(config);
  const dims = computeCanvasDimensions(config, targetWidthPx);
  canvas.width = dims.width;
  canvas.height = dims.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  ctx.clearRect(0, 0, dims.width, dims.height);

  // Frame layout coordinates
  const hasFrame = config.frameStyle !== 'none';
  const framePad = hasFrame ? Math.round(targetWidthPx * 0.045) : 0;
  const strokeWidth = hasFrame ? Math.max(2, Math.round(targetWidthPx * 0.008)) : 0;
  const qrBoxSize = targetWidthPx - framePad * 2;
  const qrBoxX = framePad;
  const qrBoxY = framePad;
  const cardRadius = Math.round(targetWidthPx * 0.04);

  // Draw outer frame backdrop if frameStyle is card
  if (config.frameStyle === 'card') {
    ctx.save();
    ctx.fillStyle = config.frameColor;
    ctx.beginPath();
    addRoundedRectPath(ctx, 0, 0, dims.width, dims.height, [
      cardRadius,
      cardRadius,
      cardRadius,
      cardRadius,
    ]);
    ctx.fill();
    ctx.restore();
  } else if (config.frameStyle === 'border' || config.frameStyle === 'bottom-label') {
    if (!config.transparentBg) {
      ctx.save();
      ctx.fillStyle = config.bgColor;
      ctx.beginPath();
      addRoundedRectPath(ctx, 0, 0, dims.width, dims.height, [
        cardRadius,
        cardRadius,
        cardRadius,
        cardRadius,
      ]);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw QR background
  if (!config.transparentBg) {
    ctx.save();
    ctx.fillStyle = config.bgColor;
    if (config.frameStyle === 'card') {
      const innerR = Math.max(6, Math.round(cardRadius * 0.65));
      ctx.beginPath();
      addRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, [
        innerR,
        innerR,
        innerR,
        innerR,
      ]);
      ctx.fill();
    } else if (config.frameStyle === 'none') {
      ctx.fillRect(0, 0, dims.width, dims.height);
    }
    ctx.restore();
  }

  // QR module grid inside qrBox
  const totalModules = n + config.quietZone * 2;
  const cell = qrBoxSize / totalModules;
  const gridOriginX = qrBoxX + config.quietZone * cell;
  const gridOriginY = qrBoxY + config.quietZone * cell;
  const gridPixelSize = n * cell;

  const fgFill = createForegroundFill(ctx, config, gridOriginX, gridOriginY, gridPixelSize);
  const eyeFill = config.customEyeColor ? config.eyeColor : fgFill;

  // Logo knockout box in grid space
  const hasLogo =
    config.logoMode === 'emblem' ||
    config.logoMode === 'monogram' ||
    (config.logoMode === 'upload' && Boolean(config.logoDataUrl));

  const logoSizePx = gridPixelSize * config.logoSizeRatio;
  const scaledLogoPad = (config.logoPadding / 512) * targetWidthPx;
  const knockoutHalf = logoSizePx / 2 + scaledLogoPad;
  const gridCenterX = gridOriginX + gridPixelSize / 2;
  const gridCenterY = gridOriginY + gridPixelSize / 2;

  // Draw the three finder patterns
  drawEyeFrame(ctx, gridOriginX, gridOriginY, cell, config.eyeFrameShape, eyeFill);
  drawEyeCenter(ctx, gridOriginX, gridOriginY, cell, config.eyeCenterShape, eyeFill);

  drawEyeFrame(
    ctx,
    gridOriginX + (n - 7) * cell,
    gridOriginY,
    cell,
    config.eyeFrameShape,
    eyeFill
  );
  drawEyeCenter(
    ctx,
    gridOriginX + (n - 7) * cell,
    gridOriginY,
    cell,
    config.eyeCenterShape,
    eyeFill
  );

  drawEyeFrame(
    ctx,
    gridOriginX,
    gridOriginY + (n - 7) * cell,
    cell,
    config.eyeFrameShape,
    eyeFill
  );
  drawEyeCenter(
    ctx,
    gridOriginX,
    gridOriginY + (n - 7) * cell,
    cell,
    config.eyeCenterShape,
    eyeFill
  );

  // Draw data modules
  const isDark = (r: number, c: number): boolean => {
    if (r < 0 || c < 0 || r >= n || c >= n) return false;
    return Boolean(qr.modules.get(r, c));
  };

  ctx.save();
  ctx.fillStyle = fgFill;

  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      if (isFinderModule(row, col, n)) continue;
      if (!isDark(row, col)) continue;

      const x = gridOriginX + col * cell;
      const y = gridOriginY + row * cell;
      const modCenterX = x + cell / 2;
      const modCenterY = y + cell / 2;

      if (
        hasLogo &&
        Math.abs(modCenterX - gridCenterX) < knockoutHalf &&
        Math.abs(modCenterY - gridCenterY) < knockoutHalf
      ) {
        continue;
      }

      if (config.moduleShape === 'square') {
        const bleed = Math.max(0.25, cell * 0.02);
        ctx.fillRect(x, y, cell + bleed, cell + bleed);
      } else if (config.moduleShape === 'dots') {
        ctx.beginPath();
        ctx.arc(modCenterX, modCenterY, cell * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (config.moduleShape === 'rounded') {
        const inset = cell * 0.06;
        const size = cell - inset * 2;
        const r = size * 0.3;
        ctx.beginPath();
        addRoundedRectPath(ctx, x + inset, y + inset, size, size, [r, r, r, r]);
        ctx.fill();
      } else if (config.moduleShape === 'diamond') {
        const half = cell * 0.46;
        ctx.beginPath();
        ctx.moveTo(modCenterX, modCenterY - half);
        ctx.lineTo(modCenterX + half, modCenterY);
        ctx.lineTo(modCenterX, modCenterY + half);
        ctx.lineTo(modCenterX - half, modCenterY);
        ctx.closePath();
        ctx.fill();
      } else if (config.moduleShape === 'classy') {
        const top = isDark(row - 1, col) && !isFinderModule(row - 1, col, n);
        const bottom = isDark(row + 1, col) && !isFinderModule(row + 1, col, n);
        const left = isDark(row, col - 1) && !isFinderModule(row, col - 1, n);
        const right = isDark(row, col + 1) && !isFinderModule(row, col + 1, n);
        const r = cell * 0.44;
        const tl = !top && !left ? r : 0;
        const tr = !top && !right ? r : 0;
        const br = !bottom && !right ? r : 0;
        const bl = !bottom && !left ? r : 0;
        const bleed = Math.max(0.2, cell * 0.02);
        ctx.beginPath();
        addRoundedRectPath(ctx, x, y, cell + bleed, cell + bleed, [tl, tr, br, bl]);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Draw center logo / emblem / monogram
  if (hasLogo) {
    const logoX = gridCenterX - logoSizePx / 2;
    const logoY = gridCenterY - logoSizePx / 2;
    const badgePad = Math.max(2, scaledLogoPad * 0.45);
    const badgeX = logoX - badgePad;
    const badgeY = logoY - badgePad;
    const badgeSize = logoSizePx + badgePad * 2;
    const badgeRadius = badgeSize * 0.22;

    if (!config.logoBgTransparent) {
      ctx.save();
      ctx.fillStyle = config.logoBgColor;
      ctx.beginPath();
      addRoundedRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, [
        badgeRadius,
        badgeRadius,
        badgeRadius,
        badgeRadius,
      ]);
      ctx.fill();
      ctx.restore();
    }

    if (config.logoMode === 'upload' && config.logoDataUrl) {
      try {
        const img = await loadImage(config.logoDataUrl);
        ctx.save();
        ctx.beginPath();
        const innerR = logoSizePx * 0.16;
        addRoundedRectPath(ctx, logoX, logoY, logoSizePx, logoSizePx, [
          innerR,
          innerR,
          innerR,
          innerR,
        ]);
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Cover-fit maintaining aspect ratio
        const aspect = img.width / img.height;
        let drawW = logoSizePx;
        let drawH = logoSizePx;
        let drawX = logoX;
        let drawY = logoY;
        if (aspect > 1) {
          drawH = logoSizePx / aspect;
          drawY = logoY + (logoSizePx - drawH) / 2;
        } else if (aspect < 1) {
          drawW = logoSizePx * aspect;
          drawX = logoX + (logoSizePx - drawW) / 2;
        }
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        ctx.restore();
      } catch {
        // Ignore broken upload image gracefully
      }
    } else if (config.logoMode === 'emblem') {
      const emblem =
        BUILTIN_EMBLEMS.find((e) => e.id === config.emblemId) ?? BUILTIN_EMBLEMS[0];
      const iconScale = (logoSizePx * 0.72) / 24;
      const offset = logoSizePx * 0.14;
      ctx.save();
      ctx.translate(logoX + offset, logoY + offset);
      ctx.scale(iconScale, iconScale);
      ctx.strokeStyle = config.customEyeColor ? config.eyeColor : config.fgColor;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const pathData of emblem.paths) {
        const path = new Path2D(pathData);
        ctx.stroke(path);
      }
      ctx.restore();
    } else if (config.logoMode === 'monogram') {
      const text = (config.monogramText || 'QR').trim().slice(0, 3).toUpperCase();
      ctx.save();
      ctx.fillStyle = config.customEyeColor ? config.eyeColor : config.fgColor;
      const fontSize = Math.round(logoSizePx * (text.length >= 3 ? 0.42 : 0.52));
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, gridCenterX, gridCenterY + fontSize * 0.04);
      ctx.restore();
    }
  }

  // Draw outer frame border & caption text
  if (config.frameStyle === 'border') {
    ctx.save();
    ctx.strokeStyle = config.frameColor;
    ctx.lineWidth = strokeWidth;
    const inset = strokeWidth / 2;
    ctx.beginPath();
    addRoundedRectPath(
      ctx,
      inset,
      inset,
      dims.width - strokeWidth,
      dims.height - strokeWidth,
      [cardRadius, cardRadius, cardRadius, cardRadius]
    );
    ctx.stroke();

    if (config.frameCaption.trim()) {
      const captionY = qrBoxY + qrBoxSize + (dims.height - (qrBoxY + qrBoxSize)) * 0.46;
      const fontSize = Math.round(targetWidthPx * 0.052);
      ctx.fillStyle = config.frameTextColor;
      ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(config.frameCaption.trim().slice(0, 36), dims.width / 2, captionY);
    }
    ctx.restore();
  } else if (config.frameStyle === 'bottom-label') {
    const labelStart = Math.round(targetWidthPx * 0.965);
    const labelHeight = dims.height - labelStart;

    ctx.save();
    // Outer frame stroke
    ctx.strokeStyle = config.frameColor;
    ctx.lineWidth = strokeWidth;
    const inset = strokeWidth / 2;
    ctx.beginPath();
    addRoundedRectPath(
      ctx,
      inset,
      inset,
      dims.width - strokeWidth,
      dims.height - strokeWidth,
      [cardRadius, cardRadius, cardRadius, cardRadius]
    );
    ctx.stroke();

    // Bottom solid banner
    ctx.fillStyle = config.frameColor;
    ctx.beginPath();
    addRoundedRectPath(ctx, 0, labelStart, dims.width, labelHeight, [
      0,
      0,
      cardRadius,
      cardRadius,
    ]);
    ctx.fill();

    // Caption text
    const caption = config.frameCaption.trim() || 'Scan to open link';
    const fontSize = Math.round(targetWidthPx * 0.058);
    ctx.fillStyle = config.frameTextColor;
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption.slice(0, 34), dims.width / 2, labelStart + labelHeight / 2);
    ctx.restore();
  } else if (config.frameStyle === 'card') {
    const labelStart = qrBoxY + qrBoxSize;
    const labelHeight = dims.height - labelStart;
    const caption = config.frameCaption.trim() || 'Scan to open link';
    const fontSize = Math.round(targetWidthPx * 0.058);
    ctx.save();
    ctx.fillStyle = config.frameTextColor;
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption.slice(0, 34), dims.width / 2, labelStart + labelHeight / 2);
    ctx.restore();
  }

  return {
    version,
    moduleCount: n,
    charCount: payload.length,
    width: dims.width,
    height: dims.height,
  };
}

export async function exportQrPngBlob(
  config: QrDesignConfig,
  resolutionPx: number
): Promise<Blob> {
  const offscreen = document.createElement('canvas');
  await renderQrToCanvas(offscreen, config, resolutionPx);
  return new Promise((resolve, reject) => {
    offscreen.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG image'));
      },
      'image/png',
      1.0
    );
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function roundedRectSvgPath(
  x: number,
  y: number,
  w: number,
  h: number,
  [tl, tr, br, bl]: [number, number, number, number]
): string {
  return [
    `M ${x + tl} ${y}`,
    `L ${x + w - tr} ${y}`,
    tr > 0 ? `Q ${x + w} ${y} ${x + w} ${y + tr}` : `L ${x + w} ${y}`,
    `L ${x + w} ${y + h - br}`,
    br > 0 ? `Q ${x + w} ${y + h} ${x + w - br} ${y + h}` : `L ${x + w} ${y + h}`,
    `L ${x + bl} ${y + h}`,
    bl > 0 ? `Q ${x} ${y + h} ${x} ${y + h - bl}` : `L ${x} ${y + h}`,
    `L ${x} ${y + tl}`,
    tl > 0 ? `Q ${x} ${y} ${x + tl} ${y}` : `L ${x} ${y}`,
    'Z',
  ].join(' ');
}

export function exportQrSvgString(config: QrDesignConfig, sizePx = 1024): string {
  const { qr, size: n } = computeQrMatrix(config);
  const dims = computeCanvasDimensions(config, sizePx);
  const hasFrame = config.frameStyle !== 'none';
  const framePad = hasFrame ? Math.round(sizePx * 0.045) : 0;
  const strokeWidth = hasFrame ? Math.max(2, Math.round(sizePx * 0.008)) : 0;
  const qrBoxSize = sizePx - framePad * 2;
  const qrBoxX = framePad;
  const qrBoxY = framePad;
  const cardRadius = Math.round(sizePx * 0.04);

  const totalModules = n + config.quietZone * 2;
  const cell = qrBoxSize / totalModules;
  const gridOriginX = qrBoxX + config.quietZone * cell;
  const gridOriginY = qrBoxY + config.quietZone * cell;
  const gridPixelSize = n * cell;

  const fgPaint = config.useGradient ? 'url(#qr-fg-grad)' : config.fgColor;
  const eyePaint = config.customEyeColor ? config.eyeColor : fgPaint;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${dims.width}" height="${dims.height}" viewBox="0 0 ${dims.width} ${dims.height}">`
  );

  // Gradient def
  if (config.useGradient) {
    parts.push('<defs>');
    if (config.gradientDirection === 'radial') {
      parts.push(
        `<radialGradient id="qr-fg-grad" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${config.fgColor}"/><stop offset="100%" stop-color="${config.fgGradientColor}"/></radialGradient>`
      );
    } else {
      const coords =
        config.gradientDirection === 'vertical'
          ? 'x1="0%" y1="0%" x2="0%" y2="100%"'
          : config.gradientDirection === 'horizontal'
            ? 'x1="0%" y1="0%" x2="100%" y2="0%"'
            : 'x1="0%" y1="0%" x2="100%" y2="100%"';
      parts.push(
        `<linearGradient id="qr-fg-grad" ${coords}><stop offset="0%" stop-color="${config.fgColor}"/><stop offset="100%" stop-color="${config.fgGradientColor}"/></linearGradient>`
      );
    }
    parts.push('</defs>');
  }

  // Backgrounds & card
  if (config.frameStyle === 'card') {
    parts.push(
      `<rect x="0" y="0" width="${dims.width}" height="${dims.height}" rx="${cardRadius}" fill="${config.frameColor}"/>`
    );
  } else if (
    (config.frameStyle === 'border' || config.frameStyle === 'bottom-label') &&
    !config.transparentBg
  ) {
    parts.push(
      `<rect x="0" y="0" width="${dims.width}" height="${dims.height}" rx="${cardRadius}" fill="${config.bgColor}"/>`
    );
  }

  if (!config.transparentBg) {
    if (config.frameStyle === 'card') {
      const innerR = Math.max(6, Math.round(cardRadius * 0.65));
      parts.push(
        `<rect x="${qrBoxX}" y="${qrBoxY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="${innerR}" fill="${config.bgColor}"/>`
      );
    } else if (config.frameStyle === 'none') {
      parts.push(`<rect x="0" y="0" width="${dims.width}" height="${dims.height}" fill="${config.bgColor}"/>`);
    }
  }

  // Eye drawing helper
  const pushEye = (ox: number, oy: number) => {
    const outerSize = cell * 7;
    const innerSize = cell * 5;
    if (config.eyeFrameShape === 'circle') {
      const cx = ox + outerSize / 2;
      const cy = oy + outerSize / 2;
      const rOuter = outerSize / 2;
      const rInner = innerSize / 2;
      const d = `M ${cx - rOuter} ${cy} A ${rOuter} ${rOuter} 0 1 0 ${cx + rOuter} ${cy} A ${rOuter} ${rOuter} 0 1 0 ${cx - rOuter} ${cy} Z M ${cx - rInner} ${cy} A ${rInner} ${rInner} 0 1 1 ${cx + rInner} ${cy} A ${rInner} ${rInner} 0 1 1 ${cx - rInner} ${cy} Z`;
      parts.push(`<path d="${d}" fill="${eyePaint}" fill-rule="evenodd"/>`);
    } else {
      const outerR = getEyeRadii(config.eyeFrameShape, outerSize);
      const innerR = getEyeRadii(config.eyeFrameShape, innerSize).map((r) =>
        Math.max(0, r * 0.72)
      ) as [number, number, number, number];
      const d =
        roundedRectSvgPath(ox, oy, outerSize, outerSize, outerR) +
        ' ' +
        roundedRectSvgPath(ox + cell, oy + cell, innerSize, innerSize, innerR);
      parts.push(`<path d="${d}" fill="${eyePaint}" fill-rule="evenodd"/>`);
    }

    const cx0 = ox + cell * 2;
    const cy0 = oy + cell * 2;
    const cSize = cell * 3;
    const midX = cx0 + cSize / 2;
    const midY = cy0 + cSize / 2;
    if (config.eyeCenterShape === 'dot') {
      parts.push(`<circle cx="${midX}" cy="${midY}" r="${cSize / 2}" fill="${eyePaint}"/>`);
    } else if (config.eyeCenterShape === 'diamond') {
      parts.push(
        `<polygon points="${midX},${cy0} ${cx0 + cSize},${midY} ${midX},${cy0 + cSize} ${cx0},${midY}" fill="${eyePaint}"/>`
      );
    } else if (config.eyeCenterShape === 'rounded') {
      parts.push(
        `<rect x="${cx0}" y="${cy0}" width="${cSize}" height="${cSize}" rx="${cSize * 0.28}" fill="${eyePaint}"/>`
      );
    } else {
      parts.push(`<rect x="${cx0}" y="${cy0}" width="${cSize}" height="${cSize}" fill="${eyePaint}"/>`);
    }
  };

  pushEye(gridOriginX, gridOriginY);
  pushEye(gridOriginX + (n - 7) * cell, gridOriginY);
  pushEye(gridOriginX, gridOriginY + (n - 7) * cell);

  // Data modules
  const hasLogo =
    config.logoMode === 'emblem' ||
    config.logoMode === 'monogram' ||
    (config.logoMode === 'upload' && Boolean(config.logoDataUrl));

  const logoSizePx = gridPixelSize * config.logoSizeRatio;
  const scaledLogoPad = (config.logoPadding / 512) * sizePx;
  const knockoutHalf = logoSizePx / 2 + scaledLogoPad;
  const gridCenterX = gridOriginX + gridPixelSize / 2;
  const gridCenterY = gridOriginY + gridPixelSize / 2;

  const isDark = (r: number, c: number): boolean => {
    if (r < 0 || c < 0 || r >= n || c >= n) return false;
    return Boolean(qr.modules.get(r, c));
  };

  const modulePaths: string[] = [];
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      if (isFinderModule(row, col, n) || !isDark(row, col)) continue;
      const x = gridOriginX + col * cell;
      const y = gridOriginY + row * cell;
      const mx = x + cell / 2;
      const my = y + cell / 2;

      if (
        hasLogo &&
        Math.abs(mx - gridCenterX) < knockoutHalf &&
        Math.abs(my - gridCenterY) < knockoutHalf
      ) {
        continue;
      }

      if (config.moduleShape === 'square') {
        const bleed = Math.max(0.25, cell * 0.02);
        modulePaths.push(`M ${x} ${y} h ${cell + bleed} v ${cell + bleed} h ${-(cell + bleed)} Z`);
      } else if (config.moduleShape === 'dots') {
        const r = cell * 0.42;
        modulePaths.push(
          `M ${mx - r} ${my} A ${r} ${r} 0 1 0 ${mx + r} ${my} A ${r} ${r} 0 1 0 ${mx - r} ${my} Z`
        );
      } else if (config.moduleShape === 'rounded') {
        const inset = cell * 0.06;
        const s = cell - inset * 2;
        const r = s * 0.3;
        modulePaths.push(roundedRectSvgPath(x + inset, y + inset, s, s, [r, r, r, r]));
      } else if (config.moduleShape === 'diamond') {
        const half = cell * 0.46;
        modulePaths.push(
          `M ${mx} ${my - half} L ${mx + half} ${my} L ${mx} ${my + half} L ${mx - half} ${my} Z`
        );
      } else if (config.moduleShape === 'classy') {
        const top = isDark(row - 1, col) && !isFinderModule(row - 1, col, n);
        const bottom = isDark(row + 1, col) && !isFinderModule(row + 1, col, n);
        const left = isDark(row, col - 1) && !isFinderModule(row, col - 1, n);
        const right = isDark(row, col + 1) && !isFinderModule(row, col + 1, n);
        const r = cell * 0.44;
        const bleed = Math.max(0.2, cell * 0.02);
        modulePaths.push(
          roundedRectSvgPath(x, y, cell + bleed, cell + bleed, [
            !top && !left ? r : 0,
            !top && !right ? r : 0,
            !bottom && !right ? r : 0,
            !bottom && !left ? r : 0,
          ])
        );
      }
    }
  }
  parts.push(`<path d="${modulePaths.join(' ')}" fill="${fgPaint}"/>`);

  // Center logo in SVG
  if (hasLogo) {
    const logoX = gridCenterX - logoSizePx / 2;
    const logoY = gridCenterY - logoSizePx / 2;
    const badgePad = Math.max(2, scaledLogoPad * 0.45);
    const badgeX = logoX - badgePad;
    const badgeY = logoY - badgePad;
    const badgeSize = logoSizePx + badgePad * 2;
    const badgeRadius = badgeSize * 0.22;

    if (!config.logoBgTransparent) {
      parts.push(
        `<rect x="${badgeX}" y="${badgeY}" width="${badgeSize}" height="${badgeSize}" rx="${badgeRadius}" fill="${config.logoBgColor}"/>`
      );
    }

    if (config.logoMode === 'upload' && config.logoDataUrl) {
      parts.push(
        `<image href="${escapeXml(config.logoDataUrl)}" x="${logoX}" y="${logoY}" width="${logoSizePx}" height="${logoSizePx}" preserveAspectRatio="xMidYMid slice"/>`
      );
    } else if (config.logoMode === 'emblem') {
      const emblem =
        BUILTIN_EMBLEMS.find((e) => e.id === config.emblemId) ?? BUILTIN_EMBLEMS[0];
      const iconScale = (logoSizePx * 0.72) / 24;
      const offset = logoSizePx * 0.14;
      const stroke = config.customEyeColor ? config.eyeColor : config.fgColor;
      parts.push(
        `<g transform="translate(${logoX + offset}, ${logoY + offset}) scale(${iconScale})" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`
      );
      for (const d of emblem.paths) {
        parts.push(`<path d="${d}"/>`);
      }
      parts.push('</g>');
    } else if (config.logoMode === 'monogram') {
      const text = (config.monogramText || 'QR').trim().slice(0, 3).toUpperCase();
      const fill = config.customEyeColor ? config.eyeColor : config.fgColor;
      const fontSize = Math.round(logoSizePx * (text.length >= 3 ? 0.42 : 0.52));
      parts.push(
        `<text x="${gridCenterX}" y="${gridCenterY}" dy="0.35em" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="${fontSize}" fill="${fill}">${escapeXml(text)}</text>`
      );
    }
  }

  // Frame border & caption
  if (config.frameStyle === 'border') {
    const inset = strokeWidth / 2;
    parts.push(
      `<rect x="${inset}" y="${inset}" width="${dims.width - strokeWidth}" height="${dims.height - strokeWidth}" rx="${cardRadius}" fill="none" stroke="${config.frameColor}" stroke-width="${strokeWidth}"/>`
    );
    if (config.frameCaption.trim()) {
      const captionY = qrBoxY + qrBoxSize + (dims.height - (qrBoxY + qrBoxSize)) * 0.46;
      const fontSize = Math.round(sizePx * 0.052);
      parts.push(
        `<text x="${dims.width / 2}" y="${captionY}" dy="0.35em" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="${fontSize}" fill="${config.frameTextColor}">${escapeXml(config.frameCaption.trim().slice(0, 36))}</text>`
      );
    }
  } else if (config.frameStyle === 'bottom-label') {
    const inset = strokeWidth / 2;
    const labelStart = Math.round(sizePx * 0.965);
    const labelHeight = dims.height - labelStart;
    const caption = config.frameCaption.trim() || 'Scan to open link';
    const fontSize = Math.round(sizePx * 0.058);
    parts.push(
      `<rect x="${inset}" y="${inset}" width="${dims.width - strokeWidth}" height="${dims.height - strokeWidth}" rx="${cardRadius}" fill="none" stroke="${config.frameColor}" stroke-width="${strokeWidth}"/>`
    );
    parts.push(
      `<path d="${roundedRectSvgPath(0, labelStart, dims.width, labelHeight, [0, 0, cardRadius, cardRadius])}" fill="${config.frameColor}"/>`
    );
    parts.push(
      `<text x="${dims.width / 2}" y="${labelStart + labelHeight / 2}" dy="0.35em" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="${fontSize}" fill="${config.frameTextColor}">${escapeXml(caption.slice(0, 34))}</text>`
    );
  } else if (config.frameStyle === 'card') {
    const labelStart = qrBoxY + qrBoxSize;
    const labelHeight = dims.height - labelStart;
    const caption = config.frameCaption.trim() || 'Scan to open link';
    const fontSize = Math.round(sizePx * 0.058);
    parts.push(
      `<text x="${dims.width / 2}" y="${labelStart + labelHeight / 2}" dy="0.35em" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="${fontSize}" fill="${config.frameTextColor}">${escapeXml(caption.slice(0, 34))}</text>`
    );
  }

  parts.push('</svg>');
  return parts.join('');
}
