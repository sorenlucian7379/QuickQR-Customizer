import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const indexHtmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(indexHtmlPath)) {
            const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
            const staticRoutes = [
              {
                slug: 'about',
                title: 'About QRLoom — Free Privacy-First QR Code Studio',
                description:
                  'Learn how QRLoom generates custom QR codes and high-resolution PNGs 100% locally in your browser with zero file uploads.',
              },
              {
                slug: 'contact',
                title: 'Contact QRLoom — Support & Feedback',
                description:
                  'Get in touch with the QRLoom team for support, bug reports, or feature feedback.',
              },
              {
                slug: 'privacy',
                title: 'Privacy Policy — QRLoom',
                description:
                  'Read the QRLoom Privacy Policy detailing 100% client-side QR processing, local storage, cookies, analytics, and advertising disclosures.',
              },
              {
                slug: 'terms',
                title: 'Terms of Use — QRLoom',
                description:
                  'Review the QRLoom Terms of Use covering acceptable use, intellectual property, and service availability.',
              },
              {
                slug: 'disclaimer',
                title: 'Disclaimer — QRLoom',
                description:
                  'Important usage guidance regarding QR code print verification and backing up your destination links and assets.',
              },
            ];

            for (const route of staticRoutes) {
              const routeHtml = baseHtml
                .replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`)
                .replace(
                  /<meta name="description" content="[^"]*" \/>/,
                  `<meta name="description" content="${route.description}" />`
                )
                .replace(
                  /<meta property="og:title" content="[^"]*" \/>/,
                  `<meta property="og:title" content="${route.title}" />`
                )
                .replace(
                  /<meta property="og:description" content="[^"]*" \/>/,
                  `<meta property="og:description" content="${route.description}" />`
                );
              fs.writeFileSync(path.join(distDir, `${route.slug}.html`), routeHtml, 'utf-8');
            }

            fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
