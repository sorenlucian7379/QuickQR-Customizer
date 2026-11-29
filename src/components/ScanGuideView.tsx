interface ScanGuideViewProps {
  onBackToDesigner: () => void;
}

const PRINT_SIZES = [
  { useCase: 'Business Card / Badge', distance: '15–25 cm', minSize: '20 × 20 mm', resolution: '512 px' },
  { useCase: 'Table Tent / Flyer', distance: '30–60 cm', minSize: '40 × 40 mm', resolution: '1024 px' },
  { useCase: 'Retail Packaging / Label', distance: '20–40 cm', minSize: '25 × 25 mm', resolution: '1024 px' },
  { useCase: 'Event Poster / Signage', distance: '1.5–3.0 m', minSize: '180 × 180 mm', resolution: '2048 px' },
  { useCase: 'Storefront Banner', distance: '4.0–8.0 m', minSize: '500 × 500 mm', resolution: '4096 px' },
];

export function ScanGuideView({ onBackToDesigner }: ScanGuideViewProps) {
  return (
    <div className="max-w-4xl flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            QR Scanability & Print Engineering Guide
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Practical sizing, contrast, and redundancy rules so every customized QR code focuses quickly across smartphone cameras and print stocks.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToDesigner}
          className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Back to Designer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            01. Contrast & Polarity
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            Camera sensors detect QR finder patterns by measuring luminance delta between dark modules and the surrounding quiet zone. Aim for a contrast ratio of at least{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              4.5:1
            </strong>{' '}
            (ideally{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              8:1+
            </strong>
            ). When exporting transparent PNGs, ensure the underlying paper or UI backdrop does not reduce contrast.
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            02. Quiet Zone Margin
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            The blank margin around the QR matrix isolates the three corner eyes from adjacent text, borders, or photography. Keep at least{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              2 to 4 modules
            </strong>{' '}
            of quiet zone whenever placing codes inside dense layouts.
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            03. Error Correction with Logos
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            QR codes use Reed-Solomon error correction to recover obscured modules. When placing a center logo or monogram covering{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              18%–26%
            </strong>{' '}
            of the matrix, always select{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">Q (25%)</strong>{' '}
            or <strong className="font-semibold text-slate-900 dark:text-slate-100">H (30%)</strong>{' '}
            recovery.
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            04. Distance-to-Size Rule
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            A reliable rule of thumb for printed media is a{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              10:1
            </strong>{' '}
            scan-distance-to-width ratio: if a viewer scans from 1 meter away, print the QR code at least 10 cm (100 mm) wide.
          </p>
        </section>
      </div>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Recommended Print Dimensions & PNG Export Resolution
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-6">Placement</th>
                <th className="py-2.5 px-4">Scan Distance</th>
                <th className="py-2.5 px-4">Minimum Print Size</th>
                <th className="py-2.5 px-6 text-right">Recommended PNG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {PRINT_SIZES.map((row) => (
                <tr key={row.useCase} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-6 font-medium text-slate-900 dark:text-slate-100">
                    {row.useCase}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {row.distance}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {row.minSize}
                  </td>
                  <td className="py-3 px-6 font-mono tabular-nums text-slate-900 dark:text-slate-100 font-semibold text-right">
                    {row.resolution}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
