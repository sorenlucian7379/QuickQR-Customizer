import { useState } from 'react';
import {
  ChevronDown,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Zap,
} from 'lucide-react';

const HOW_TO_STEPS = [
  {
    step: '01',
    title: 'Paste Your Destination Link',
    description:
      'Enter any website URL, product page, menu, or event link. QRLoom validates capacity automatically and suggests a clean export filename.',
  },
  {
    step: '02',
    title: 'Customize Pattern, Colors & Logo',
    description:
      'Choose module geometry, corner eyes, gradients, or transparent backgrounds, and embed an uploaded logo, built-in icon, or monogram.',
  },
  {
    step: '03',
    title: 'Preview Contrast & Download PNG',
    description:
      'Check live WCAG contrast against light, dark, or grid backdrops, pick your resolution up to 4096px, and download your print-ready PNG.',
  },
];

const WHY_FEATURES = [
  {
    icon: Lock,
    title: '100% Client-Side Privacy',
    description:
      'No file uploads and no server logging. Your destination links, uploaded brand logos, and saved presets stay strictly inside your browser memory.',
  },
  {
    icon: Zap,
    title: 'Instant Local Rendering',
    description:
      'Every style tweak updates the high-DPI canvas in real time with zero network round-trips or server queues.',
  },
  {
    icon: InfinityIcon,
    title: 'Free & Unlimited Use',
    description:
      'Generate and export as many custom QR codes as you need with no watermarks, no expiring redirect links, and no account sign-up.',
  },
  {
    icon: Layers,
    title: 'Print & Screen Precision',
    description:
      'Export razor-sharp PNGs from 512px to 4096px with optional transparent backgrounds, vector SVG output, and built-in scanability checks.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Are my links or uploaded logo files ever sent to a server?',
    answer:
      'No. QRLoom runs 100% client-side inside your web browser. QR matrices are calculated locally in JavaScript, and any logo image you select is read via the browser FileReader API strictly on your device—nothing is uploaded or stored on any external server.',
  },
  {
    question: 'What image formats and resolutions are supported for download and upload?',
    answer:
      'You can export crisp raster PNG images at 512×512px, 1024×1024px, 2048×2048px, or 4096×4096px (with optional transparent backgrounds), as well as scalable SVG vector files. For center logo overlays, you can upload PNG, SVG, JPG, or WebP images up to 4 MB.',
  },
  {
    question: 'Do these QR codes expire or depend on a third-party redirect service?',
    answer:
      'Never. QRLoom encodes your destination URL directly into standard ISO/IEC 18004 QR modules without wrapping it in a tracking redirect. Your QR codes work permanently as long as your destination link remains active.',
  },
  {
    question: 'Which browsers and devices are compatible?',
    answer:
      'QRLoom works in all modern desktop and mobile browsers including Chrome, Safari, Firefox, and Edge. Copying PNGs directly to the clipboard uses the standard Web Clipboard API, while PNG and SVG downloads work universally across browsers.',
  },
  {
    question: 'How do I make sure a customized QR code with a logo scans reliably?',
    answer:
      'Use High (H · 30%) or Quartile (Q · 25%) error correction whenever adding a center logo or monogram, maintain at least 2 modules of quiet zone margin, and follow the live scanability indicator to keep ink-to-background contrast above 4.5:1.',
  },
];

export function HomeSections() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="flex flex-col gap-14 pt-8 border-t border-slate-200 dark:border-slate-800">
      {/* Step-by-step How It Works */}
      <section id="how-it-works" className="scroll-mt-24">
        <div className="max-w-2xl mb-6">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            How to Create a Custom QR Code
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Three straightforward steps from link to print-ready PNG—no account or server upload required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HOW_TO_STEPS.map((item) => (
            <article
              key={item.step}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none p-6 transition-all duration-150 hover:border-slate-300 dark:hover:border-slate-700"
            >
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                Step {item.step}
              </span>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Why Use This Tool? Feature Grid */}
      <section aria-labelledby="why-use-heading">
        <div className="max-w-2xl mb-6">
          <h2
            id="why-use-heading"
            className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight"
          >
            Why Use QRLoom
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Built for designers, small businesses, and developers who need fast, verifiable QR graphics without subscriptions or tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {WHY_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none p-6 flex items-start gap-4 transition-all duration-150 hover:border-slate-300 dark:hover:border-slate-700"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" className="scroll-mt-24">
        <div className="max-w-2xl mb-6">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Answers on privacy, supported formats, browser compatibility, and print reliability.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none divide-y divide-slate-200 dark:divide-slate-800">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
