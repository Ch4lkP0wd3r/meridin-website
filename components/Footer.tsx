import React from 'react';
import { Page } from '../App';

interface FooterProps {
  onNavigate: (page: Page) => void;
}

const pageLinks: { label: string; path: Page }[] = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Process', path: '/process' },
  { label: 'Work / Findings', path: '/work' },
  { label: 'About', path: '/about' },
  { label: 'Blog', path: '/blog' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Contact', path: '/contact' },
];

const legalLinks: { label: string; path: Page }[] = [
  { label: 'Terms & Conditions', path: '/terms' },
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Refund Policy', path: '/refund-policy' },
  { label: 'Cancellation Policy', path: '/cancellation-policy' },
];

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => (
  <footer className="py-14 md:py-20 bg-black px-6 md:px-10 border-t border-white/5">
    <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-14">
      <div className="space-y-5">
        <a href="/" onClick={(event) => { event.preventDefault(); onNavigate('/'); }} className="flex items-center gap-3">
          <img src="/meridin-logo.png" alt="" width="48" height="48" className="w-10 h-10 object-contain" />
          <span className="font-serif-luxury text-xl text-white">Meridin &amp; Co.</span>
        </a>
        <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
          Website security audits and practical hardening for small teams and individuals.
        </p>
        <a href="mailto:support@meridin.co.in" className="text-xs text-zinc-300 hover:text-white">support@meridin.co.in</a>
      </div>

      <div>
        <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white mb-5">Explore</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-[10px] text-zinc-500 uppercase tracking-widest">
          {pageLinks.map(({ label, path }) => (
            <li key={path}>
              <a href={path} onClick={(event) => { event.preventDefault(); onNavigate(path); }} className="hover:text-white transition-colors">{label}</a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white mb-5">Legal</h2>
        <ul className="space-y-3 text-[10px] text-zinc-500 uppercase tracking-widest">
          {legalLinks.map(({ label, path }) => (
            <li key={path}>
              <a href={path} onClick={(event) => { event.preventDefault(); onNavigate(path); }} className="hover:text-white transition-colors">{label}</a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white mb-5">Connect</h2>
        <p className="text-zinc-500 text-xs leading-relaxed mb-4">We reply within one business day.</p>
        <a href="/contact" onClick={(event) => { event.preventDefault(); onNavigate('/contact'); }} className="text-[10px] font-bold uppercase tracking-[0.2em] text-white hover:text-zinc-300">
          Book a free 15-minute call →
        </a>
        <p className="text-zinc-700 text-[10px] mt-5">LinkedIn profile link will be added when supplied.</p>
      </div>
    </div>
    <div className="max-w-[1400px] mx-auto mt-12 pt-6 border-t border-white/5">
      <p className="text-[9px] text-zinc-600 uppercase tracking-[0.2em]">© {new Date().getFullYear()} Meridin &amp; Co. Website security, thoughtfully delivered.</p>
    </div>
  </footer>
);
