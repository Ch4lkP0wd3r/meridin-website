import React, { useState } from 'react';
import { Page } from '../App';

interface NavigationProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { label: string; path: Page }[] = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Process', path: '/process' },
  { label: 'Work', path: '/work' },
  { label: 'About', path: '/about' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

export const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, path: Page) => {
    event.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="fixed top-0 left-0 w-full z-[1000] px-5 md:px-12 py-4 md:py-6 bg-black/85 backdrop-blur-3xl border-b border-white/5">
      <nav aria-label="Main navigation" className="max-w-[1400px] mx-auto flex justify-between items-center gap-4">
        <a href="/" onClick={(event) => navigate(event, '/')} className="flex items-center gap-3 group shrink-0">
          <img
            src="/meridin-logo.png"
            alt=""
            width="48"
            height="48"
            className="w-10 h-10 md:w-12 md:h-12 object-contain"
          />
          <span className="font-serif-luxury text-lg md:text-xl text-white tracking-tight hidden sm:block">Meridin &amp; Co.</span>
        </a>

        <ul className="hidden lg:flex items-center gap-5 text-[9px] text-zinc-500 font-bold uppercase tracking-[0.2em]">
          {navItems.map(({ label, path }) => (
            <li key={path}>
              <a
                href={path}
                aria-current={currentPage === path ? 'page' : undefined}
                onClick={(event) => navigate(event, path)}
                className={`hover:text-white transition-colors ${currentPage === path ? 'text-white' : ''}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href="/contact"
            onClick={(event) => navigate(event, '/contact')}
            className="pill-button px-4 sm:px-6 py-3 text-[9px] md:text-[10px]"
          >
            Book a call
          </a>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
            className="lg:hidden w-10 h-10 border border-white/15 rounded-full text-white/80"
          >
            <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <ul id="mobile-navigation" className="lg:hidden max-w-[1400px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2 pt-5 pb-2 text-[10px] text-zinc-300 font-bold uppercase tracking-[0.2em]">
          {navItems.map(({ label, path }) => (
            <li key={path}>
              <a
                href={path}
                aria-current={currentPage === path ? 'page' : undefined}
                onClick={(event) => navigate(event, path)}
                className="block rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 hover:text-white hover:border-white/20"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
};
