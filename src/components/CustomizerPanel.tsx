import { ChangeEvent, useRef, useState } from 'react';
import {
  ClipboardPaste,
  ImagePlus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  BUILTIN_EMBLEMS,
  COLOR_SWATCHES,
  DEFAULT_QR_CONFIG,
  QR_PRESETS,
} from '../data/presets';
import {
  ErrorCorrectionLevel,
  EyeCenterShape,
  EyeFrameShape,
  FrameStyle,
  GradientDirection,
  LogoMode,
  ModuleShape,
  QrDesignConfig,
  QrPreset,
} from '../types/qr';
import { normalizeHex, normalizeUrlInput } from '../utils/color';

interface CustomizerPanelProps {
  config: QrDesignConfig;
  onChange: (updater: (prev: QrDesignConfig) => QrDesignConfig) => void;
  onReset: () => void;
}

const SAMPLE_LINKS = [
  { label: 'Product Launch', url: 'https://example.com/launch' },
  { label: 'Digital Menu', url: 'https://roastery.example.com/menu' },
  { label: 'Portfolio', url: 'https://studio.example.com/work' },
  { label: 'Event Pass', url: 'https://summit.example.com/rsvp' },
];

const MODULE_SHAPES: { id: ModuleShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dots', label: 'Dots' },
  { id: 'classy', label: 'Classy' },
  { id: 'diamond', label: 'Diamond' },
];

const EYE_FRAMES: { id: EyeFrameShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'leaf', label: 'Leaf' },
];

const EYE_CENTERS: { id: EyeCenterShape; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'dot', label: 'Dot' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'diamond', label: 'Diamond' },
];

const ECC_OPTIONS: { id: ErrorCorrectionLevel; label: string; ratio: string }[] = [
  { id: 'L', label: 'Low', ratio: '7%' },
  { id: 'M', label: 'Medium', ratio: '15%' },
  { id: 'Q', label: 'Quartile', ratio: '25%' },
  { id: 'H', label: 'High', ratio: '30%' },
];

const GRADIENT_DIRS: { id: GradientDirection; label: string }[] = [
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'vertical', label: 'Vertical' },
  { id: 'horizontal', label: 'Horizontal' },
  { id: 'radial', label: 'Radial' },
];

const FRAME_STYLES: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'border', label: 'Border' },
  { id: 'bottom-label', label: 'Bottom Label' },
  { id: 'card', label: 'Card' },
];

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (hex: string) => void;
}

function ColorField({ id, label, value, disabled, onChange }: ColorFieldProps) {
  const [draft, setDraft] = useState(value);
  const lastProp = useRef(value);
  if (lastProp.current !== value) {
    lastProp.current = value;
    if (draft !== value) setDraft(value);
  }

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    const valid = normalizeHex(raw);
    if (valid) onChange(valid);
  };

  return (
    <div className={disabled ? 'opacity-50 pointer-events-none' : ''}>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
      >
        {label}
      </label>
      <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-800/80 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={normalizeHex(value) ?? '#0f172a'}
          onChange={(e) => {
            setDraft(e.target.value);
            onChange(e.target.value);
          }}
          className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent p-0 shrink-0"
        />
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={() => setDraft(value)}
          spellCheck={false}
          maxLength={7}
          className="w-full text-xs font-mono text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none uppercase"
        />
      </div>
    </div>
  );
}

function ModuleShapeGlyph({ shape }: { shape: ModuleShape }) {
  if (shape === 'square') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <rect x="3" y="3" width="8" height="8" />
        <rect x="13" y="3" width="8" height="8" />
        <rect x="3" y="13" width="8" height="8" />
        <rect x="13" y="13" width="8" height="8" />
      </svg>
    );
  }
  if (shape === 'rounded') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <rect x="3" y="3" width="8" height="8" rx="2.5" />
        <rect x="13" y="3" width="8" height="8" rx="2.5" />
        <rect x="3" y="13" width="8" height="8" rx="2.5" />
        <rect x="13" y="13" width="8" height="8" rx="2.5" />
      </svg>
    );
  }
  if (shape === 'dots') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <circle cx="7" cy="7" r="4" />
        <circle cx="17" cy="7" r="4" />
        <circle cx="7" cy="17" r="4" />
        <circle cx="17" cy="17" r="4" />
      </svg>
    );
  }
  if (shape === 'diamond') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <polygon points="7,3 11,7 7,11 3,7" />
        <polygon points="17,3 21,7 17,11 13,7" />
        <polygon points="7,13 11,17 7,21 3,17" />
        <polygon points="17,13 21,17 17,21 13,17" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M3 7a4 4 0 0 1 4-4h4v8H3V7Zm10-4h4a4 4 0 0 1 4 4v4h-8V3ZM3 13h8v8H7a4 4 0 0 1-4-4v-4Zm10 0h8v4a4 4 0 0 1-4 4h-4v-8Z" />
    </svg>
  );
}

export function CustomizerPanel({ config, onChange, onReset }: CustomizerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const patch = (partial: Partial<QrDesignConfig>) => {
    onChange((prev) => ({ ...prev, ...partial }));
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        patch({ url: text.trim() });
      }
    } catch {
      // Clipboard read not granted; user can paste directly into the input
    }
  };

  const applyPreset = (preset: QrPreset) => {
    onChange((prev) => ({
      ...prev,
      ...preset.config,
    }));
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Image must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadError(null);
        onChange((prev) => ({
          ...prev,
          logoMode: 'upload',
          logoDataUrl: reader.result as string,
          errorCorrection:
            prev.errorCorrection === 'L' || prev.errorCorrection === 'M'
              ? 'H'
              : prev.errorCorrection,
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleLogoModeSelect = (mode: LogoMode) => {
    onChange((prev) => ({
      ...prev,
      logoMode: mode,
      errorCorrection:
        mode !== 'none' && (prev.errorCorrection === 'L' || prev.errorCorrection === 'M')
          ? 'H'
          : prev.errorCorrection,
    }));
  };

  const normalizedPreview = normalizeUrlInput(config.url);
  const needsProtocolHint =
    config.url.trim().length > 0 && !/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(config.url.trim());

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none divide-y divide-slate-200 dark:divide-slate-800">
      {/* 1. Link Destination */}
      <section className="p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              1. Destination Link
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enter any website URL, deep link, or landing page address.
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/80 px-3 py-2 focus-within:border-blue-600 focus-within:ring-3 focus-within:ring-blue-600/15 transition-all">
          <input
            type="url"
            value={config.url}
            onChange={(e) => patch({ url: e.target.value })}
            placeholder="https://your-domain.com/page"
            aria-label="Destination URL"
            className="w-full text-sm font-mono text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          {config.url && (
            <button
              type="button"
              onClick={() => patch({ url: '' })}
              aria-label="Clear URL"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handlePaste}
            title="Paste URL from clipboard"
            className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>Paste</span>
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 mr-1">Try:</span>
            {SAMPLE_LINKS.map((sample) => (
              <button
                key={sample.url}
                type="button"
                onClick={() => patch({ url: sample.url })}
                className="px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
          {needsProtocolHint && (
            <span className="text-slate-500 dark:text-slate-400 font-mono">
              Encodes as {normalizedPreview}
            </span>
          )}
        </div>
      </section>

      {/* 2. Quick Style Presets */}
      <section className="p-6">
        <div className="mb-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            2. Curated Style Presets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Apply a balanced geometry and color system in one click, then refine below.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {QR_PRESETS.map((preset) => {
            const pFg = preset.config.fgColor ?? DEFAULT_QR_CONFIG.fgColor;
            const pGrad = preset.config.fgGradientColor ?? pFg;
            const pBg = preset.config.bgColor ?? '#ffffff';
            const isMatch =
              config.moduleShape === preset.config.moduleShape &&
              config.eyeFrameShape === preset.config.eyeFrameShape &&
              config.fgColor === pFg &&
              config.bgColor === pBg;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`text-left p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-2.5 ${
                  isMatch
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 ring-1 ring-blue-600'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/60 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-md border border-slate-200 dark:border-slate-700 shrink-0"
                  style={{
                    background: preset.config.useGradient
                      ? `linear-gradient(135deg, ${pFg}, ${pGrad})`
                      : pFg,
                  }}
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {preset.name}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {preset.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Pattern & Geometry */}
      <section className="p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            3. Pattern & Geometry
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Shape the data modules, corner finder eyes, quiet zone margin, and redundancy.
          </p>
        </div>

        {/* Module Shape */}
        <div>
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
            Data Module Shape
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            {MODULE_SHAPES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => patch({ moduleShape: m.id })}
                className={`py-2.5 px-2 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  config.moduleShape === m.id
                    ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <ModuleShapeGlyph shape={m.id} />
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Corner Eye Frame & Center */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Corner Eye Frame
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {EYE_FRAMES.map((eye) => (
                <button
                  key={eye.id}
                  type="button"
                  onClick={() => patch({ eyeFrameShape: eye.id })}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    config.eyeFrameShape === eye.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {eye.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Corner Eye Center
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {EYE_CENTERS.map((center) => (
                <button
                  key={center.id}
                  type="button"
                  onClick={() => patch({ eyeCenterShape: center.id })}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    config.eyeCenterShape === center.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {center.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quiet Zone & Error Correction */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="quiet-zone-slider"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Quiet Zone Margin
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {config.quietZone} modules
              </span>
            </div>
            <input
              id="quiet-zone-slider"
              type="range"
              min={0}
              max={6}
              step={1}
              value={config.quietZone}
              onChange={(e) => patch({ quietZone: Number(e.target.value) })}
              className="w-full studio-slider"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Error Correction Level
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {ECC_OPTIONS.map((ecc) => (
                <button
                  key={ecc.id}
                  type="button"
                  onClick={() => patch({ errorCorrection: ecc.id })}
                  title={`${ecc.label} (${ecc.ratio} recovery)`}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    config.errorCorrection === ecc.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {ecc.id} · {ecc.ratio}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Colors & Gradient */}
      <section className="p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              4. Colors & Surface
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Use solid ink or directional gradients with solid or transparent PNG backing.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => patch({ useGradient: false })}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !config.useGradient
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Solid Ink
            </button>
            <button
              type="button"
              onClick={() => patch({ useGradient: true })}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                config.useGradient
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Gradient
            </button>
          </div>
        </div>

        {/* Swatches */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Ink swatches:</span>
          {COLOR_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Select color ${swatch}`}
              onClick={() => patch({ fgColor: swatch })}
              className={`w-6 h-6 rounded-md border transition-transform cursor-pointer hover:scale-110 ${
                config.fgColor.toLowerCase() === swatch
                  ? 'ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-slate-900 border-slate-400'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>

        {/* Color Pickers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <ColorField
            id="fg-color"
            label={config.useGradient ? 'Gradient Start' : 'Foreground Ink'}
            value={config.fgColor}
            onChange={(hex) => patch({ fgColor: hex })}
          />

          {config.useGradient && (
            <ColorField
              id="fg-grad-color"
              label="Gradient End"
              value={config.fgGradientColor}
              onChange={(hex) => patch({ fgGradientColor: hex })}
            />
          )}

          <ColorField
            id="bg-color"
            label="Background Canvas"
            value={config.bgColor}
            disabled={config.transparentBg}
            onChange={(hex) => patch({ bgColor: hex })}
          />
        </div>

        {config.useGradient && (
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Gradient Direction
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-md">
              {GRADIENT_DIRS.map((dir) => (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => patch({ gradientDirection: dir.id })}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    config.gradientDirection === dir.id
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {dir.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Background transparency & custom eye color toggles */}
        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={config.transparentBg}
              onChange={(e) => patch({ transparentBg: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-600 cursor-pointer"
            />
            <span>Transparent PNG background</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={config.customEyeColor}
              onChange={(e) => patch({ customEyeColor: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-600 cursor-pointer"
            />
            <span>Custom corner eye color</span>
          </label>
        </div>

        {config.customEyeColor && (
          <div className="max-w-xs">
            <ColorField
              id="eye-color"
              label="Corner Eye Color"
              value={config.eyeColor}
              onChange={(hex) => patch({ eyeColor: hex })}
            />
          </div>
        )}
      </section>

      {/* 5. Center Logo / Emblem */}
      <section className="p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              5. Center Logo & Emblem
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Automatically clears center modules behind your brand mark or monogram.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'none', label: 'None' },
                { id: 'upload', label: 'Upload' },
                { id: 'emblem', label: 'Emblem' },
                { id: 'monogram', label: 'Monogram' },
              ] as { id: LogoMode; label: string }[]
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleLogoModeSelect(mode.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  config.logoMode === mode.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {config.logoMode === 'upload' && (
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                <span>{config.logoDataUrl ? 'Replace logo image' : 'Choose PNG / SVG / JPG'}</span>
              </button>

              {config.logoDataUrl && (
                <div className="flex items-center gap-2">
                  <img
                    src={config.logoDataUrl}
                    alt="Uploaded center logo"
                    className="w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 object-contain bg-white p-0.5"
                  />
                  <button
                    type="button"
                    onClick={() => patch({ logoDataUrl: '', logoMode: 'none' })}
                    className="p-1.5 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    aria-label="Remove uploaded logo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            {uploadError && <p className="text-xs text-red-600 dark:text-red-400">{uploadError}</p>}
          </div>
        )}

        {config.logoMode === 'emblem' && (
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {BUILTIN_EMBLEMS.map((emb) => (
              <button
                key={emb.id}
                type="button"
                onClick={() => patch({ emblemId: emb.id })}
                className={`py-2 px-1 rounded-lg border flex flex-col items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  config.emblemId === emb.id
                    ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {emb.paths.map((d, idx) => (
                    <path key={idx} d={d} />
                  ))}
                </svg>
                <span>{emb.label}</span>
              </button>
            ))}
          </div>
        )}

        {config.logoMode === 'monogram' && (
          <div className="max-w-xs">
            <label
              htmlFor="monogram-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Monogram Characters (1–3 letters)
            </label>
            <input
              id="monogram-input"
              type="text"
              maxLength={3}
              value={config.monogramText}
              onChange={(e) => patch({ monogramText: e.target.value })}
              placeholder="QR"
              className="w-full px-3 py-2 text-sm font-display font-bold uppercase tracking-wider border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>
        )}

        {config.logoMode !== 'none' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 items-end">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="logo-size-slider"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Logo Size
                </label>
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {Math.round(config.logoSizeRatio * 100)}%
                </span>
              </div>
              <input
                id="logo-size-slider"
                type="range"
                min={0.14}
                max={0.3}
                step={0.01}
                value={config.logoSizeRatio}
                onChange={(e) => patch({ logoSizeRatio: Number(e.target.value) })}
                className="w-full studio-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="logo-pad-slider"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Knockout Margin
                </label>
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {config.logoPadding} px
                </span>
              </div>
              <input
                id="logo-pad-slider"
                type="range"
                min={0}
                max={14}
                step={1}
                value={config.logoPadding}
                onChange={(e) => patch({ logoPadding: Number(e.target.value) })}
                className="w-full studio-slider"
              />
            </div>

            <div>
              <ColorField
                id="logo-bg-color"
                label="Badge Backdrop"
                value={config.logoBgColor}
                disabled={config.logoBgTransparent}
                onChange={(hex) => patch({ logoBgColor: hex })}
              />
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.logoBgTransparent}
                  onChange={(e) => patch({ logoBgTransparent: e.target.checked })}
                  className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 text-blue-600 cursor-pointer"
                />
                <span>Transparent badge</span>
              </label>
            </div>
          </div>
        )}
      </section>

      {/* 6. Frame & Callout Label */}
      <section className="p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              6. Frame & Callout Label
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Optional outer frame and action text baked directly into the exported PNG.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {FRAME_STYLES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => patch({ frameStyle: f.id })}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  config.frameStyle === f.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {config.frameStyle !== 'none' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="frame-caption"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Caption Text
              </label>
              <input
                id="frame-caption"
                type="text"
                maxLength={34}
                value={config.frameCaption}
                onChange={(e) => patch({ frameCaption: e.target.value })}
                placeholder="Scan to open link"
                className="w-full px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <ColorField
              id="frame-color"
              label="Frame Color"
              value={config.frameColor}
              onChange={(hex) => patch({ frameColor: hex })}
            />

            <ColorField
              id="frame-text-color"
              label="Caption Color"
              value={config.frameTextColor}
              onChange={(hex) => patch({ frameTextColor: hex })}
            />
          </div>
        )}
      </section>
    </div>
  );
}
