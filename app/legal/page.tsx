'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type Theme = 'light' | 'dark' | 'sepia';

export default function LegalPage() {
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('bor-theme') as Theme;
    if (savedTheme) setTheme(savedTheme);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('bor-theme', theme);
    }
  }, [theme, mounted]);

  if (!mounted) return null;

  const themeClasses = {
    light: 'bg-stone-50 text-stone-900',
    dark: 'bg-zinc-950 text-zinc-100',
    sepia: 'bg-amber-50 text-amber-950',
  };

  const headingClass = theme === 'dark' ? 'text-white' : '';
  const mutedClass = theme === 'dark' ? 'text-zinc-400' : 'text-stone-600';
  const linkClass = theme === 'dark' ? 'text-zinc-300 hover:text-white' : 'text-stone-700 hover:text-stone-900';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${themeClasses[theme]}`}>
      {/* Header */}
      <header className={`border-b ${theme === 'dark' ? 'border-zinc-800 bg-zinc-950' : 'border-stone-200 bg-stone-50'}`}>
        <div className="max-w-3xl mx-auto px-6 py-4">
          <Link href="/" className={`text-lg font-light tracking-wide ${linkClass}`}>
            ← Back to Bill
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className={`text-3xl font-serif mb-12 ${headingClass}`}>Legal</h1>

        {/* Privacy Policy */}
        <section className="mb-16">
          <h2 className={`text-2xl font-serif mb-4 ${headingClass}`}>Privacy Policy</h2>
          <p className={`text-sm mb-2 ${mutedClass}`}>Last updated: December 30, 2026</p>
          
          <div className={`space-y-4 ${mutedClass}`}>
            <p>
              The Computational Rights Project (&quot;we&quot;, &quot;us&quot;) operates computationalrights.org. This page informs you of our policies regarding the collection, use, and disclosure of information.
            </p>
            
            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Information We Collect</h3>
            <p>
              We do not ask for or store personal information such as names or email addresses on this site. We do measure how the site is used, with the two analytics services below.
            </p>
            <p>
              <strong className={headingClass}>Vercel Analytics.</strong> This site loads Vercel Analytics to count page views and record the page, referrer, country, browser and device type. It sets no cookies and does not follow you across sites.
            </p>
            <p>
              <strong className={headingClass}>PostHog.</strong> When the site is deployed with a PostHog key (without a key PostHog makes no network calls), PostHog records page views and sends them to the PostHog host set at deployment (https://us.i.posthog.com by default). The site&apos;s PostHog settings turn off autocapture of clicks and form input, session recording, heatmaps, page-leave events, dead-click capture, performance capture, exception capture and surveys. The site does not load the PostHog account&apos;s remote settings, so they cannot turn on anything else, such as recording browser console messages. The site asks PostHog not to derive your location. PostHog receives the IP address of your request and stores it unless the PostHog project is set to discard client IP data. That is a project setting the maintainers control. PostHog stores an anonymous identifier in your browser (in local storage and a cookie) so repeat visits can be counted.
            </p>
            <p>
              <strong className={headingClass}>Your browser.</strong> The site saves your theme, view and audience choices in your browser&apos;s local storage. They are not sent to us.
            </p>
            <p>
              Our hosting provider (Vercel) may also collect standard server logs (IP addresses, browser type, pages visited) for security and performance purposes.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Third-Party Links</h3>
            <p>
              This site contains links to external sites, such as GitHub, that have their own privacy policies. We are not responsible for their practices.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Email Contact</h3>
            <p>
              If you email us (e.g., sponsor@supernal.ai), we will use your email address only to respond to your inquiry. We do not add contacts to mailing lists without explicit consent.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Changes</h3>
            <p>
              We may update this policy. Changes will be posted on this page with an updated date.
            </p>
          </div>
        </section>

        {/* Terms of Use */}
        <section className="mb-16">
          <h2 className={`text-2xl font-serif mb-4 ${headingClass}`}>Terms of Use</h2>
          
          <div className={`space-y-4 ${mutedClass}`}>
            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Content License</h3>
            <p>
              The Bill of Computational Rights and associated documentation are released under{' '}
              <a 
                href="https://creativecommons.org/publicdomain/zero/1.0/" 
                target="_blank" 
                rel="noopener noreferrer"
                className={`underline ${linkClass}`}
              >
                CC0 1.0 Universal (Public Domain)
              </a>
              . You may copy, modify, distribute, and use the work, even for commercial purposes, without asking permission.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Contributions</h3>
            <p>
              By submitting contributions (pull requests, issues, comments) to our GitHub repository, you agree that your contributions will be licensed under the same CC0 license.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>No Legal Advice</h3>
            <p>
              The Bill of Computational Rights is a philosophical and advocacy document. It is not legal advice and does not create legally enforceable rights. Consult qualified legal counsel for legal matters.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Disclaimer</h3>
            <p>
              This site and its contents are provided &quot;as is&quot; without warranty of any kind. We are not liable for any damages arising from your use of this site or reliance on its contents.
            </p>

            <h3 className={`text-lg font-medium mt-6 ${headingClass}`}>Sponsorship</h3>
            <p>
              Sponsorship commitments are agreements between sponsors and Supernal Intelligence. Sponsorship does not grant editorial control over the Bill&apos;s contents or a role in deciding amendments. Supernal Intelligence operates this site, is its Founding Sponsor, and is a signatory; see the Sponsors page for the full disclosure.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-zinc-900' : 'bg-stone-100'}`}>
          <h2 className={`text-lg font-medium mb-2 ${headingClass}`}>Contact</h2>
          <p className={mutedClass}>
            For questions about these policies:{' '}
            <a href="mailto:legal@supernal.ai" className={`underline ${linkClass}`}>
              legal@supernal.ai
            </a>
          </p>
          <p className={`mt-2 ${mutedClass}`}>
            Operated by Supernal Intelligence ·{' '}
            <a href="https://supernal.ai" target="_blank" rel="noopener noreferrer" className={`underline ${linkClass}`}>
              supernal.ai
            </a>
          </p>
        </section>

        {/* Footer */}
        <footer className={`mt-16 pt-8 border-t text-center text-sm ${theme === 'dark' ? 'border-zinc-800 text-zinc-500' : 'border-stone-200 text-stone-500'}`}>
          <Link href="/" className={`underline underline-offset-2 ${linkClass}`}>
            Back to The Bill of Computational Rights
          </Link>
        </footer>
      </main>
    </div>
  );
}
