import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { CustomizerPanel } from './components/CustomizerPanel';
import { QrPreviewStage } from './components/QrPreviewStage';
import { SavedCodesView } from './components/SavedCodesView';
import { ScanGuideView } from './components/ScanGuideView';
import { TemplatesView } from './components/TemplatesView';
import { DEFAULT_QR_CONFIG } from './data/presets';
import { QrDesignConfig, SavedQrItem } from './types/qr';
import { normalizeUrlInput, suggestFilename } from './utils/color';
import { exportQrPngBlob } from './utils/qrRenderer';

type ActiveTab = 'designer' | 'templates' | 'saved' | 'guide';

const STORAGE_KEY = 'qrloom_saved_designs_v1';

function loadSavedItems(): SavedQrItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('designer');
  const [config, setConfig] = useState<QrDesignConfig>(DEFAULT_QR_CONFIG);
  const [resolutionPx, setResolutionPx] = useState<number>(2048);
  const [filename, setFilename] = useState<string>(() =>
    suggestFilename(DEFAULT_QR_CONFIG.url)
  );
  const [filenameEdited, setFilenameEdited] = useState<boolean>(false);
  const [savedItems, setSavedItems] = useState<SavedQrItem[]>(() => loadSavedItems());
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [headerExporting, setHeaderExporting] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedItems]);

  const handleConfigChange = (updater: (prev: QrDesignConfig) => QrDesignConfig) => {
    setConfig((prev) => {
      const next = updater(prev);
      if (!filenameEdited && next.url !== prev.url) {
        setFilename(suggestFilename(next.url));
      }
      return next;
    });
  };

  const handleReset = () => {
    setConfig(DEFAULT_QR_CONFIG);
    setFilename(suggestFilename(DEFAULT_QR_CONFIG.url));
    setFilenameEdited(false);
  };

  const handleApplyConfig = (nextConfig: QrDesignConfig) => {
    setConfig(nextConfig);
    setFilename(suggestFilename(nextConfig.url));
    setFilenameEdited(false);
    setActiveTab('designer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveToLibrary = () => {
    const normalized = normalizeUrlInput(config.url) || 'https://example.com';
    let title = 'Custom QR';
    try {
      const u = new URL(normalized);
      title = u.hostname.replace(/^www\./, '');
    } catch {
      title = normalized.slice(0, 32);
    }

    const entry: SavedQrItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: config.frameCaption.trim() && config.frameStyle !== 'none'
        ? `${title} — ${config.frameCaption.trim()}`
        : title,
      createdAt: new Date().toISOString(),
      config: { ...config },
    };

    setSavedItems((prev) => [entry, ...prev].slice(0, 36));
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleHeaderDownload = async () => {
    setHeaderExporting(true);
    try {
      const blob = await exportQrPngBlob(config, resolutionPx);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const cleanName = (filename.trim() || 'qr-code').replace(/\.png$/i, '');
      link.href = url;
      link.download = `${cleanName}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setHeaderExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('designer')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            QRLoom
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="flex items-center gap-5 sm:gap-7 text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('designer')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'designer'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Designer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'templates'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeTab === 'saved'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {savedItems.length > 0 ? `Saved (${savedItems.length})` : 'Saved Codes'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`hidden sm:inline-block py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'guide'
                  ? 'border-blue-600 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Scan Guide
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderDownload}
              disabled={headerExporting}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-300 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{headerExporting ? 'Exporting...' : 'Download PNG'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {activeTab === 'designer' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  Link to Custom QR Code
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Customize geometry, gradients, center emblems, and frames, then export print-ready PNGs up to 4096px.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <CustomizerPanel
                  config={config}
                  onChange={handleConfigChange}
                  onReset={handleReset}
                />
              </div>

              <div className="lg:col-span-5 lg:sticky lg:top-22">
                <QrPreviewStage
                  config={config}
                  resolutionPx={resolutionPx}
                  onResolutionChange={setResolutionPx}
                  filename={filename}
                  onFilenameChange={(val) => {
                    setFilenameEdited(true);
                    setFilename(val);
                  }}
                  onSaveToLibrary={handleSaveToLibrary}
                  justSaved={justSaved}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <TemplatesView onApplyTemplate={handleApplyConfig} />
        )}

        {activeTab === 'saved' && (
          <SavedCodesView
            items={savedItems}
            onLoadItem={handleApplyConfig}
            onDeleteItem={handleDeleteSaved}
            onGoToDesigner={() => setActiveTab('designer')}
          />
        )}

        {activeTab === 'guide' && (
          <ScanGuideView onBackToDesigner={() => setActiveTab('designer')} />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            QRLoom — QR matrix generation and PNG rendering run entirely in your browser.
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Scanability Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
