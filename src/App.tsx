import { useEffect, useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { CustomizerPanel } from './components/CustomizerPanel';
import { Footer, FooterNavTarget } from './components/Footer';
import { HomeSections } from './components/HomeSections';
import {
  AboutPage,
  ContactPage,
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './components/InfoPages';
import { QrPreviewStage } from './components/QrPreviewStage';
import { SavedCodesView } from './components/SavedCodesView';
import { ScanGuideView } from './components/ScanGuideView';
import { TemplatesView } from './components/TemplatesView';
import { DEFAULT_QR_CONFIG } from './data/presets';
import { QrDesignConfig, SavedQrItem } from './types/qr';
import { normalizeUrlInput, suggestFilename } from './utils/color';
import { exportQrPngBlob } from './utils/qrRenderer';

type PageRoute = 'home' | 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';
type WorkspaceTab = 'designer' | 'templates' | 'saved' | 'guide';

const STORAGE_KEY = 'qrloom_saved_designs_v1';
const THEME_STORAGE_KEY = 'qrloom_theme';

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

function getInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

const PAGE_ROUTES: PageRoute[] = ['about', 'contact', 'privacy', 'terms', 'disclaimer'];

function getBasePath(): string {
  const pathWithoutRoute = window.location.pathname
    .replace(/\/index\.html$/i, '/')
    .replace(/\/(about|contact|privacy|terms|disclaimer)(\.html)?\/?$/i, '/');
  return pathWithoutRoute.endsWith('/') ? pathWithoutRoute : `${pathWithoutRoute}/`;
}

function parseRouteFromLocation(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if ((PAGE_ROUTES as string[]).includes(hash)) {
    return hash as PageRoute;
  }
  const match = window.location.pathname
    .toLowerCase()
    .match(/\/(about|contact|privacy|terms|disclaimer)(?:\.html)?\/?$/);
  if (match && (PAGE_ROUTES as string[]).includes(match[1])) {
    return match[1] as PageRoute;
  }
  return 'home';
}

export default function App() {
  const [page, setPage] = useState<PageRoute>(() => parseRouteFromLocation());
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('designer');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => getInitialTheme());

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
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const syncRoute = () => {
      setPage(parseRouteFromLocation());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedItems]);

  const navigateTo = (target: FooterNavTarget) => {
    setMobileMenuOpen(false);
    const basePath = getBasePath();

    if (target === 'how-it-works' || target === 'faq') {
      setPage('home');
      setWorkspaceTab('designer');
      window.history.pushState(null, '', basePath);
      setTimeout(() => {
        const el = document.getElementById(target);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return;
    }

    setPage(target);
    const nextUrl = target === 'home' ? basePath : `${basePath}${target}`;
    window.history.pushState(null, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTool = () => {
    setPage('home');
    setWorkspaceTab('designer');
    window.history.pushState(null, '', getBasePath());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
    setPage('home');
    setWorkspaceTab('designer');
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
      name:
        config.frameCaption.trim() && config.frameStyle !== 'none'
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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand Logo + Name */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            <BrandMark className="w-7 h-7" />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              QRLoom
            </span>
          </button>

          {/* Desktop Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'home'
                  ? 'border-blue-600 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateTo('how-it-works')}
              className="py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => navigateTo('faq')}
              className="py-1 border-b-2 border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'about'
                  ? 'border-blue-600 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateTo('contact')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                page === 'contact'
                  ? 'border-blue-600 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right Controls: Theme Toggle + Primary Action + Mobile Menu */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleHeaderDownload}
              disabled={headerExporting}
              className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {headerExporting ? 'Exporting...' : 'Download PNG'}
              </span>
              <span className="sm:hidden">PNG</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-col gap-1"
          >
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'how-it-works', label: 'How It Works' },
                { id: 'faq', label: 'FAQ' },
                { id: 'about', label: 'About Us' },
                { id: 'contact', label: 'Contact Us' },
              ] as { id: FooterNavTarget; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {page === 'home' && (
          <div className="flex flex-col gap-10">
            {/* Hero & Workspace Toolbar */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                <div className="max-w-2xl">
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight text-balance">
                    Convert Any Link into a Custom QR Code
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Customize shapes, gradients, logos, and frames, then export crisp PNGs up to 4096px directly in your browser.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>100% Client-Side Privacy</span>
                    <span aria-hidden="true">·</span>
                    <span>Zero File Uploads</span>
                    <span aria-hidden="true">·</span>
                    <span>Free &amp; Unlimited</span>
                  </div>
                </div>

                {/* Workspace Mode Switcher */}
                <div
                  className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl w-fit max-w-full overflow-x-auto"
                  role="tablist"
                  aria-label="QR Studio Workspace Views"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'designer'}
                    onClick={() => setWorkspaceTab('designer')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      workspaceTab === 'designer'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Designer
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'templates'}
                    onClick={() => setWorkspaceTab('templates')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      workspaceTab === 'templates'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Templates
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'saved'}
                    onClick={() => setWorkspaceTab('saved')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      workspaceTab === 'saved'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {savedItems.length > 0 ? `Saved (${savedItems.length})` : 'Saved Codes'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workspaceTab === 'guide'}
                    onClick={() => setWorkspaceTab('guide')}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      workspaceTab === 'guide'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    Scan Guide
                  </button>
                </div>
              </div>
            </div>

            {/* Active Workspace View */}
            {workspaceTab === 'designer' && (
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
            )}

            {workspaceTab === 'templates' && (
              <TemplatesView onApplyTemplate={handleApplyConfig} />
            )}

            {workspaceTab === 'saved' && (
              <SavedCodesView
                items={savedItems}
                onLoadItem={handleApplyConfig}
                onDeleteItem={handleDeleteSaved}
                onGoToDesigner={() => setWorkspaceTab('designer')}
              />
            )}

            {workspaceTab === 'guide' && (
              <ScanGuideView onBackToDesigner={() => setWorkspaceTab('designer')} />
            )}

            {/* How It Works, Why Use This Tool, FAQ */}
            <HomeSections />
          </div>
        )}

        {page === 'about' && <AboutPage onBackToTool={handleBackToTool} />}
        {page === 'contact' && <ContactPage onBackToTool={handleBackToTool} />}
        {page === 'privacy' && <PrivacyPolicyPage onBackToTool={handleBackToTool} />}
        {page === 'terms' && <TermsPage onBackToTool={handleBackToTool} />}
        {page === 'disclaimer' && <DisclaimerPage onBackToTool={handleBackToTool} />}
      </main>

      {/* Multi-Column Professional Footer */}
      <Footer onNavigate={navigateTo} />
    </div>
  );
}
