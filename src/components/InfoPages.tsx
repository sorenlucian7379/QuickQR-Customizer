import { FormEvent, ReactNode, useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';

interface PageShellProps {
  title: string;
  subtitle: string;
  onBackToTool: () => void;
  children: ReactNode;
}

function PageShell({ title, subtitle, onBackToTool, children }: PageShellProps) {
  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div>
        <button
          type="button"
          onClick={onBackToTool}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tool</span>
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
          {subtitle}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm dark:shadow-none p-6 sm:p-8 flex flex-col gap-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {children}
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onBackToTool}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tool</span>
        </button>
      </div>
    </div>
  );
}

export function AboutPage({ onBackToTool }: { onBackToTool: () => void }) {
  return (
    <PageShell
      title="About QRLoom"
      subtitle="Our mission is to provide free, fast, privacy-first browser utilities that run completely on your own device."
      onBackToTool={onBackToTool}
    >
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Privacy-First Browser Engineering
        </h2>
        <p>
          Most online QR code generators upload your links or brand assets to remote servers, wrap URLs in tracking redirects, or lock high-resolution downloads behind paid subscriptions. QRLoom was built to take the opposite approach.
        </p>
        <p>
          Every QR matrix calculation, custom geometry pass, center logo composite, and high-DPI PNG or SVG export executes locally inside your web browser. Nothing you type or upload is transmitted to or stored on any server.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Built for Real-World Print & Digital Workflows
        </h2>
        <p>
          Whether you are preparing product packaging, cafe table cards, event badges, or slide decks, QRLoom pairs full design customization with built-in contrast checks, quiet-zone controls, and Reed-Solomon error correction guidance so your codes scan reliably on the first try.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Free, Open-Access & Zero Lock-In
        </h2>
        <p>
          Because QRLoom encodes standard ISO/IEC 18004 QR codes directly to your destination URL, the exported files never expire and never rely on an intermediary service. Once downloaded, your PNG and SVG assets are yours forever.
        </p>
      </section>
    </PageShell>
  );
}

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactPage({ onBackToTool }: { onBackToTool: () => void }) {
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): ContactFormErrors => {
    const next: ContactFormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      next.subject = 'Please enter a short subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  return (
    <PageShell
      title="Contact Us"
      subtitle="Questions, bug reports, or feature suggestions? Reach out using the form below or email our support inbox directly."
      onBackToTool={onBackToTool}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Direct Support Email
            </p>
            <a
              href="mailto:support@yourdomain.com"
              className="text-sm font-mono font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              support@yourdomain.com
            </a>
          </div>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Typical response within 1–2 business days
        </span>
      </div>

      {submitted ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <h2 className="font-display text-base font-semibold">
              Message received
            </h2>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Thank you, <strong className="font-semibold">{form.name.trim()}</strong>. Your inquiry regarding{' '}
            <strong className="font-semibold">{form.subject.trim()}</strong> has been validated and prepared for{' '}
            <span className="font-mono text-xs">support@yourdomain.com</span>.
          </p>
          <div>
            <button
              type="button"
              onClick={() => {
                setForm({ name: '', email: '', subject: '', message: '' });
                setErrors({});
                setSubmitted(false);
              }}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Send another message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm((p) => ({ ...p, email: e.target.value }));
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              value={form.subject}
              onChange={(e) => {
                setForm((p) => ({ ...p, subject: e.target.value }));
                if (errors.subject) setErrors((p) => ({ ...p, subject: undefined }));
              }}
              placeholder="Feedback, support question, or partnership"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.subject}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={form.message}
              onChange={(e) => {
                setForm((p) => ({ ...p, message: e.target.value }));
                if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
              }}
              placeholder="Tell us how we can help..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 resize-y"
            />
            {errors.message && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message}</p>
            )}
          </div>

          <div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </div>
        </form>
      )}
    </PageShell>
  );
}

export function PrivacyPolicyPage({ onBackToTool }: { onBackToTool: () => void }) {
  return (
    <PageShell
      title="Privacy Policy"
      subtitle="Effective Date: November 2026 · QRLoom is engineered around local, client-side processing."
      onBackToTool={onBackToTool}
    >
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          1. Local Client-Side Processing (No File Uploads)
        </h2>
        <p>
          All QR code generation, customization, and image rendering on QRLoom occur strictly within your browser on your own device. Any URLs you enter and any logo or image files you select for center overlays are processed locally in browser memory via JavaScript and HTML5 Canvas. We do not upload, transmit, inspect, or store your input links, uploaded images, or generated QR files on any external server.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          2. Browser Local Storage
        </h2>
        <p>
          If you choose to save a QR design to your Saved Codes library or toggle Light/Dark mode, those preferences are stored locally in your browser&apos;s <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">localStorage</code> so they persist across visits. You can clear this data at any time through your browser settings or by deleting saved designs inside the Saved Codes tab.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          3. Cookies & Analytics
        </h2>
        <p>
          We may use privacy-conscious web analytics tools (such as Google Analytics) to understand aggregate traffic patterns, page views, and browser compatibility. These tools may use cookies or anonymized identifiers to measure site usage without accessing any links or files processed inside the QR generator. You can disable cookies in your browser settings at any time.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          4. Third-Party Advertising (Google AdSense)
        </h2>
        <p>
          To keep QRLoom free and unlimited, this website may display third-party advertisements such as Google AdSense. Third-party vendors, including Google, may use cookies to serve ads based on a user&apos;s prior visits to this website or other websites. Users may opt out of personalized advertising by visiting Google Ads Settings or{' '}
          <span className="font-mono text-xs">aboutads.info</span>.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          5. Contact Regarding Privacy
        </h2>
        <p>
          If you have questions about this Privacy Policy, please contact us at{' '}
          <a
            href="mailto:support@yourdomain.com"
            className="text-blue-600 dark:text-blue-400 font-mono text-xs hover:underline"
          >
            support@yourdomain.com
          </a>
          .
        </p>
      </section>
    </PageShell>
  );
}

export function TermsPage({ onBackToTool }: { onBackToTool: () => void }) {
  return (
    <PageShell
      title="Terms of Use"
      subtitle="By accessing or using QRLoom, you agree to the following terms and conditions."
      onBackToTool={onBackToTool}
    >
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          1. Acceptable Use
        </h2>
        <p>
          You may use QRLoom for lawful personal, educational, and commercial purposes. You are solely responsible for the URLs, content, and embedded logos you encode into QR codes, and you agree not to use this tool to distribute malicious links, phishing destinations, or unlawful material.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          2. Intellectual Property
        </h2>
        <p>
          You retain full rights to any QR code PNG or SVG graphics you generate using QRLoom, as well as any custom logos you supply. The QRLoom web application source code, interface design, and brand assets remain the property of their respective owners.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          3. Service Availability (&ldquo;As-Is&rdquo;)
        </h2>
        <p>
          QRLoom is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind, whether express or implied, including uninterrupted availability, merchantability, or fitness for a particular purpose.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          4. Limitation of Liability
        </h2>
        <p>
          To the fullest extent permitted by law, QRLoom and its operators shall not be liable for any indirect, incidental, special, or consequential damages—including printing costs, lost revenue, or data loss—arising from your use of or inability to use the tool.
        </p>
      </section>
    </PageShell>
  );
}

export function DisclaimerPage({ onBackToTool }: { onBackToTool: () => void }) {
  return (
    <PageShell
      title="Disclaimer"
      subtitle="Important usage guidance regarding general utility operation, print verification, and data backups."
      onBackToTool={onBackToTool}
    >
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          General Utility Purpose
        </h2>
        <p>
          QRLoom is provided for general utility and convenience purposes. While we follow standard ISO/IEC 18004 QR encoding specifications and provide real-time contrast and error-correction guidance, scan performance can vary depending on printer ink, paper texture, lighting, camera hardware, and extreme custom styling.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Always Test Before Mass Printing
        </h2>
        <p>
          Before ordering bulk print runs (packaging, flyers, banners, or merchandise), always test your exported PNG or SVG at its final physical dimensions using multiple smartphone cameras.
        </p>
      </section>

      <section className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Keep Backups of Important Files & Links
        </h2>
        <p>
          Because saved designs are stored exclusively in your browser&apos;s local storage and are never synced to a remote server, clearing browser data or switching devices will remove your local history. Always keep independent backups of important destination URLs, original logo assets, and exported PNG/SVG files.
        </p>
      </section>
    </PageShell>
  );
}
