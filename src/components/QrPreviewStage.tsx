import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Copy,
  Download,
  FileCode2,
  ShieldCheck,
} from 'lucide-react';
import {
  BackdropPreview,
  QrDesignConfig,
  QrRenderMetrics,
} from '../types/qr';
import { assessScanability, normalizeUrlInput } from '../utils/color';
import {
  computeCanvasDimensions,
  exportQrPngBlob,
  exportQrSvgString,
  renderQrToCanvas,
} from '../utils/qrRenderer';

interface QrPreviewStageProps {
  config: QrDesignConfig;
  resolutionPx: number;
  onResolutionChange: (res: number) => void;
  filename: string;
  onFilenameChange: (name: string) => void;
  onSaveToLibrary: () => void;
  justSaved: boolean;
}

const RESOLUTIONS = [512, 1024, 2048, 4096];

export function QrPreviewStage({
  config,
  resolutionPx,
  onResolutionChange,
  filename,
  onFilenameChange,
  onSaveToLibrary,
  justSaved,
}: QrPreviewStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [backdrop, setBackdrop] = useState<BackdropPreview>('checkerboard');
  const [metrics, setMetrics] = useState<QrRenderMetrics | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas) return;

    renderQrToCanvas(canvas, config, 720)
      .then((m) => {
        if (!active) return;
        setMetrics(m);
        setRenderError(null);
      })
      .catch((err) => {
        if (!active) return;
        setRenderError(
          err instanceof Error ? err.message : 'Unable to encode this URL into a QR code.'
        );
      });

    return () => {
      active = false;
    };
  }, [config]);

  const scanability = assessScanability(
    config.fgColor,
    config.bgColor,
    config.transparentBg
  );
  const exportDims = computeCanvasDimensions(config, resolutionPx);
  const cleanFilename = (filename.trim() || 'qr-code').replace(/\.png$/i, '');
  const resolvedUrl = normalizeUrlInput(config.url);
  const hasLogoWarning =
    config.logoMode !== 'none' &&
    (config.errorCorrection === 'L' || config.errorCorrection === 'M');

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const blob = await exportQrPngBlob(config, resolutionPx);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${cleanFilename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyPng = async () => {
    try {
      const blob = await exportQrPngBlob(config, Math.min(resolutionPx, 2048));
      if (navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopyState('copied');
      } else {
        setCopyState('error');
      }
    } catch {
      setCopyState('error');
    }
    setTimeout(() => setCopyState('idle'), 2200);
  };

  const handleDownloadSvg = () => {
    const svgText = exportQrSvgString(config, 1024);
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cleanFilename}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const stageBgClass =
    backdrop === 'checkerboard'
      ? 'bg-checkerboard'
      : backdrop === 'dark'
        ? 'bg-slate-900 dark:bg-slate-950'
        : 'bg-white';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none p-6 flex flex-col gap-5">
      {/* Stage header & backdrop switch */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Live Preview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">
            {resolvedUrl || 'https://example.com'}
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0"
          role="group"
          aria-label="Preview backdrop"
        >
          {(['checkerboard', 'white', 'dark'] as BackdropPreview[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setBackdrop(mode)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                backdrop === mode
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {mode === 'checkerboard' ? 'Grid' : mode === 'white' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>

      {/* Preview Canvas Frame */}
      <div
        className={`relative rounded-xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 flex items-center justify-center min-h-[320px] transition-colors ${stageBgClass}`}
      >
        {renderError ? (
          <div className="text-center max-w-xs py-8">
            <AlertTriangle className="w-7 h-7 text-amber-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Link exceeds QR capacity
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{renderError}</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            aria-label={`QR code preview for ${resolvedUrl}`}
            className="w-full max-w-[310px] h-auto block drop-shadow-sm"
          />
        )}
      </div>

      {/* Unboxed Metadata Readout */}
      {metrics && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums px-0.5">
          <div className="flex items-center gap-2">
            <span>
              {exportDims.width} × {exportDims.height} px
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {metrics.moduleCount} × {metrics.moduleCount} grid
            </span>
            <span aria-hidden="true">·</span>
            <span>ECC {config.errorCorrection}</span>
          </div>
          <span>Version {metrics.version}</span>
        </div>
      )}

      {/* Contrast & Error Correction Advisories */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col gap-2">
        <div className="flex items-start gap-2.5">
          {scanability.status === 'poor' || scanability.status === 'caution' ? (
            <AlertTriangle
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                scanability.status === 'poor'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            />
          ) : (
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          )}
          <div className="text-xs leading-relaxed">
            <span
              className={`font-semibold tabular-nums ${
                scanability.status === 'poor'
                  ? 'text-red-700 dark:text-red-400'
                  : scanability.status === 'caution'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {scanability.label}
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              {' '}
              — {scanability.message}
            </span>
          </div>
        </div>

        {hasLogoWarning && (
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-lg px-3 py-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              Center logos cover data modules. Switching Error Correction to{' '}
              <strong className="font-semibold">Q (25%)</strong> or{' '}
              <strong className="font-semibold">H (30%)</strong> ensures reliable scans.
            </span>
          </div>
        )}
      </div>

      {/* Export Controls */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col gap-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="export-filename"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              File name
            </label>
            <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50/60 dark:bg-slate-800/70 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 transition-all">
              <input
                id="export-filename"
                type="text"
                value={filename}
                onChange={(e) => onFilenameChange(e.target.value)}
                placeholder="qr-code"
                className="w-full px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none"
              />
              <span className="pr-3 text-xs font-mono text-slate-400 dark:text-slate-500 select-none">
                .png
              </span>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              PNG Resolution
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {RESOLUTIONS.map((res) => (
                <button
                  key={res}
                  type="button"
                  onClick={() => onResolutionChange(res)}
                  className={`py-1.5 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    resolutionPx === res
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Primary PNG Download CTA */}
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={Boolean(renderError) || downloading}
          className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Download className="w-4 h-4" />
          <span>
            {downloading
              ? 'Rendering PNG...'
              : `Download PNG (${exportDims.width}×${exportDims.height})`}
          </span>
        </button>

        {/* Secondary Export Row */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleCopyPng}
            disabled={Boolean(renderError)}
            className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copyState === 'copied' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
              </>
            ) : copyState === 'error' ? (
              <span>Unavailable</span>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy PNG</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadSvg}
            disabled={Boolean(renderError)}
            className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Export SVG</span>
          </button>

          <button
            type="button"
            onClick={onSaveToLibrary}
            disabled={Boolean(renderError)}
            className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {justSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
