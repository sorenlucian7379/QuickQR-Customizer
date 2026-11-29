import { ArrowRight } from 'lucide-react';
import { DEFAULT_QR_CONFIG, QR_TEMPLATES } from '../data/presets';
import { QrDesignConfig, QrTemplateItem } from '../types/qr';
import { QrThumbnail } from './QrThumbnail';

interface TemplatesViewProps {
  onApplyTemplate: (templateConfig: QrDesignConfig) => void;
}

export function TemplatesView({ onApplyTemplate }: TemplatesViewProps) {
  const handleSelect = (tpl: QrTemplateItem) => {
    onApplyTemplate({
      ...DEFAULT_QR_CONFIG,
      ...tpl.config,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-2xl">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          Ready-to-Print QR Templates
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
          Start with a domain-tested layout tuned for contrast, error correction, and print readability. Selecting any template loads its full configuration into the designer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {QR_TEMPLATES.map((tpl) => {
          const fullConfig: QrDesignConfig = {
            ...DEFAULT_QR_CONFIG,
            ...tpl.config,
          };

          return (
            <article
              key={tpl.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {tpl.category}
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {tpl.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {tpl.description}
                </p>

                <div
                  className={`mt-4 rounded-lg border border-slate-200 dark:border-slate-700 p-5 flex items-center justify-center ${
                    fullConfig.transparentBg
                      ? 'bg-checkerboard'
                      : 'bg-slate-50 dark:bg-slate-800/70'
                  }`}
                >
                  <QrThumbnail config={fullConfig} size={156} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                  {tpl.sampleUrl}
                </span>
                <button
                  type="button"
                  onClick={() => handleSelect(tpl)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Use Template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
