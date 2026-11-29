import { Download, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { QrDesignConfig, SavedQrItem } from '../types/qr';
import { suggestFilename } from '../utils/color';
import { exportQrPngBlob } from '../utils/qrRenderer';
import { QrThumbnail } from './QrThumbnail';

interface SavedCodesViewProps {
  items: SavedQrItem[];
  onLoadItem: (config: QrDesignConfig) => void;
  onDeleteItem: (id: string) => void;
  onGoToDesigner: () => void;
}

export function SavedCodesView({
  items,
  onLoadItem,
  onDeleteItem,
  onGoToDesigner,
}: SavedCodesViewProps) {
  const handleQuickDownload = async (item: SavedQrItem) => {
    const blob = await exportQrPngBlob(item.config, 2048);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${suggestFilename(item.config.url)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Saved QR Designs
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Saved locally in your browser so you can revisit styles, update destination links, or re-export crisp PNGs at 2048px.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToDesigner}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New QR Code</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center max-w-lg mx-auto my-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No saved QR designs yet
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Customize a QR code in the designer and click Save to keep a reusable snapshot of its colors, geometry, and frame here.
          </p>
          <button
            type="button"
            onClick={onGoToDesigner}
            className="mt-5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Open Designer</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · ECC {item.config.errorCorrection} · {item.config.moduleShape}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div
                  className={`mt-4 rounded-lg border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-center ${
                    item.config.transparentBg
                      ? 'bg-checkerboard'
                      : 'bg-slate-50 dark:bg-slate-800/70'
                  }`}
                >
                  <QrThumbnail config={item.config} size={148} />
                </div>

                <p className="mt-3 text-xs font-mono text-slate-600 dark:text-slate-400 truncate">
                  {item.config.url}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadItem(item.config)}
                  className="flex-1 py-2 px-3 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Edit in Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDownload(item)}
                  className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
