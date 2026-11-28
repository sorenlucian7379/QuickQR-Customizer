export interface ContrastAssessment {
  ratio: number;
  label: string;
  status: 'optimal' | 'good' | 'caution' | 'poor';
  message: string;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toLowerCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toLowerCase();
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHex(hex) ?? '#000000';
  const value = parseInt(normalized.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function channelLuminance(c: number): number {
  const srgb = c / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function assessScanability(
  fgHex: string,
  bgHex: string,
  transparentBg: boolean
): ContrastAssessment {
  if (transparentBg) {
    const lum = getRelativeLuminance(fgHex);
    if (lum > 0.72) {
      return {
        ratio: 1,
        label: 'Light ink on transparent',
        status: 'caution',
        message: 'Light foreground requires placement over dark surfaces to scan reliably.',
      };
    }
    return {
      ratio: 12,
      label: 'Transparent canvas',
      status: 'good',
      message: 'Ensure final placement surface has high contrast against the modules.',
    };
  }

  const ratio = getContrastRatio(fgHex, bgHex);
  const fgLum = getRelativeLuminance(fgHex);
  const bgLum = getRelativeLuminance(bgHex);
  const isInverted = fgLum > bgLum;

  if (ratio < 3.0) {
    return {
      ratio,
      label: `${ratio.toFixed(1)}:1 · Low contrast`,
      status: 'poor',
      message: 'Most camera scanners will struggle. Increase contrast between ink and background.',
    };
  }

  if (isInverted) {
    return {
      ratio,
      label: `${ratio.toFixed(1)}:1 · Inverted`,
      status: 'caution',
      message: 'Inverted light-on-dark codes scan on modern phones, though dark-on-light is safest.',
    };
  }

  if (ratio < 4.5) {
    return {
      ratio,
      label: `${ratio.toFixed(1)}:1 · Moderate`,
      status: 'caution',
      message: 'Usable in bright lighting, but darker modules will improve scan distance.',
    };
  }

  if (ratio >= 8.0) {
    return {
      ratio,
      label: `${ratio.toFixed(1)}:1 · Optimal`,
      status: 'optimal',
      message: 'High contrast ensures instant camera focus across print and screens.',
    };
  }

  return {
    ratio,
    label: `${ratio.toFixed(1)}:1 · Good`,
    status: 'good',
    message: 'Reliable contrast for screen and standard print applications.',
  };
}

export function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function suggestFilename(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return 'qr-code';
  try {
    const parsed = new URL(normalizeUrlInput(trimmed));
    const host = parsed.hostname.replace(/^www\./, '').replace(/[^a-zA-Z0-9-]+/g, '-');
    const pathSlug = parsed.pathname
      .replace(/^\/+|\/+$/g, '')
      .split('/')[0]
      ?.replace(/[^a-zA-Z0-9-]+/g, '-');
    const base = pathSlug ? `${host}-${pathSlug}` : host;
    return `qr-${base.slice(0, 42) || 'link'}`;
  } catch {
    return 'qr-code';
  }
}
