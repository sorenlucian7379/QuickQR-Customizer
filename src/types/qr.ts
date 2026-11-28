export type ModuleShape = 'square' | 'rounded' | 'dots' | 'classy' | 'diamond';
export type EyeFrameShape = 'square' | 'rounded' | 'circle' | 'leaf';
export type EyeCenterShape = 'square' | 'dot' | 'rounded' | 'diamond';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
export type GradientDirection = 'diagonal' | 'vertical' | 'horizontal' | 'radial';
export type FrameStyle = 'none' | 'border' | 'bottom-label' | 'card';
export type LogoMode = 'none' | 'upload' | 'emblem' | 'monogram';
export type BackdropPreview = 'checkerboard' | 'white' | 'dark';

export interface QrDesignConfig {
  url: string;
  errorCorrection: ErrorCorrectionLevel;
  quietZone: number; // 0 to 6 modules
  moduleShape: ModuleShape;
  eyeFrameShape: EyeFrameShape;
  eyeCenterShape: EyeCenterShape;
  useGradient: boolean;
  fgColor: string;
  fgGradientColor: string;
  gradientDirection: GradientDirection;
  bgColor: string;
  transparentBg: boolean;
  customEyeColor: boolean;
  eyeColor: string;
  logoMode: LogoMode;
  logoDataUrl: string;
  emblemId: string;
  monogramText: string;
  logoSizeRatio: number; // 0.14 to 0.30
  logoPadding: number; // 0 to 12 px relative to base
  logoBgColor: string;
  logoBgTransparent: boolean;
  frameStyle: FrameStyle;
  frameCaption: string;
  frameColor: string;
  frameTextColor: string;
}

export interface QrPreset {
  id: string;
  name: string;
  subtitle: string;
  config: Partial<QrDesignConfig>;
}

export interface QrTemplateItem {
  id: string;
  title: string;
  category: string;
  description: string;
  sampleUrl: string;
  config: Partial<QrDesignConfig>;
}

export interface SavedQrItem {
  id: string;
  name: string;
  createdAt: string;
  config: QrDesignConfig;
}

export interface QrRenderMetrics {
  version: number;
  moduleCount: number;
  charCount: number;
  width: number;
  height: number;
}
