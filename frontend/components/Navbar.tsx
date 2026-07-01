'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Icon from '@/lib/icons';
import { siteConfig } from '@/lib/site-config';
import { getMarqueeTexts, getMarqueeStyle } from '@/app/actions';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hash, setHash] = useState(() => typeof window !== 'undefined' ? window.location.hash : '');
  const [announcements, setAnnouncements] = useState<string[] | null>(null);
  const [animStyle, setAnimStyle] = useState('scroll');
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    getMarqueeTexts().then((texts) => {
      if (texts.length > 0) setAnnouncements(texts);
    });
    getMarqueeStyle().then((style) => {
      if (style) setAnimStyle(style);
    });
  }, []);

  const items = announcements ?? siteConfig.announcements;
  const cycleStyles = ['fade', 'blink', 'typewriter', 'slide', 'glow'];
  const animRef = useRef(animStyle);
  animRef.current = animStyle;

  /* Inject dynamic keyframes so each item gets an equal time slot */
  useEffect(() => {
    const n = items.length;
    const style = animRef.current;
    if (!cycleStyles.includes(style) || n <= 1) return;
    const slot = 100 / n;
    const margin = slot * 0.12;
    let kf = `@keyframes dyn-${style} {\n`;
    for (let i = 0; i < n; i++) {
      const s = i * slot, mIn = s + margin, mOut = s + slot - margin, e = (i + 1) * slot;
      kf += `${s}%{opacity:0}\n${mIn}%{opacity:1}\n${mOut}%{opacity:1}\n${e}%{opacity:0}\n`;
    }
    kf += '}\n';
    if (style === 'typewriter') {
      kf = `@keyframes dyn-${style} {\n`;
      for (let i = 0; i < n; i++) {
        const s = i * slot, mIn = s + margin, mOut = s + slot - margin, e = (i + 1) * slot;
        kf += `${s}%{width:0;opacity:0;border-right-color:transparent}\n${mIn}%{width:100%;opacity:1;border-right-color:currentColor}\n${mOut}%{width:100%;opacity:1;border-right-color:currentColor}\n${e}%{width:100%;opacity:0;border-right-color:transparent}\n`;
      }
      kf += '100%{width:100%;opacity:0;border-right-color:transparent}\n}\n';
    }
    if (style === 'slide') {
      kf = `@keyframes dyn-${style} {\n`;
      for (let i = 0; i < n; i++) {
        const s = i * slot, mIn = s + margin, mOut = s + slot - margin, e = (i + 1) * slot;
        kf += `${s}%{transform:translate3d(100%,0,0);opacity:0}\n${mIn}%{transform:translate3d(0,0,0);opacity:1}\n${mOut}%{transform:translate3d(0,0,0);opacity:1}\n${e}%{transform:translate3d(-100%,0,0);opacity:0}\n`;
      }
      kf += '100%{transform:translate3d(-100%,0,0);opacity:0}\n}\n';
    }
    if (style === 'glow') {
      kf = `@keyframes dyn-${style} {\n`;
      for (let i = 0; i < n; i++) {
        const s = i * slot, mIn = s + margin, mOut = s + slot - margin, e = (i + 1) * slot;
        kf += `${s}%{opacity:0.3;text-shadow:none}\n${mIn}%{opacity:1;text-shadow:0 0 8px currentColor,0 0 16px currentColor,0 0 24px currentColor}\n${mOut}%{opacity:1;text-shadow:0 0 8px currentColor,0 0 16px currentColor,0 0 24px currentColor}\n${e}%{opacity:0.3;text-shadow:none}\n`;
      }
      kf += '100%{opacity:0.3;text-shadow:none}\n}\n';
    }
    if (style === 'blink') {
      kf = `@keyframes dyn-${style} {\n`;
      for (let i = 0; i < n; i++) {
        const s = i * slot, mIn = s + margin, mOut = s + slot - margin, e = (i + 1) * slot;
        kf += `${s}%{opacity:0}\n${mIn}%{opacity:1}\n${mOut}%{opacity:1}\n${e}%{opacity:0}\n`;
      }
      kf += '100%{opacity:0}\n}\n';
    }
    if (style === 'fade') {
      kf = `@keyframes dyn-${style} {\n`;
      for (let i = 0; i < n; i++) {
        const s = i * slot, mIn = s + margin, mOut = s + slot - margin, e = (i + 1) * slot;
        kf += `${s}%{opacity:0}\n${mIn}%{opacity:1}\n${mOut}%{opacity:1}\n${e}%{opacity:0}\n`;
      }
      kf += '100%{opacity:0}\n}\n';
    }
    const el = document.createElement('style');
    el.id = `dyn-marquee-${style}`;
    el.textContent = kf;
    document.head.appendChild(el);
    return () => { document.getElementById(el.id)?.remove(); };
  }, [animStyle, items.length]);

  useEffect(() => {
    const onPopState = () => setHash(window.location.hash);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [pathname]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, []);

  const scrollToSection = useCallback((e: React.MouseEvent, section: string) => {
    if (pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(section);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', `/#${section}`);
      }
      setHash(`#${section}`);
    }
    closeMenu();
  }, [pathname, closeMenu]);

  const goHome = useCallback(() => {
    setHash('');
    closeMenu();
  }, [closeMenu]);

  const isActive = (path: string) => pathname === path && !hash;
  const isClassActive = ['/class9', '/class10', '/class11', '/class12'].includes(pathname);

  const handleDropdownEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDropdownOpen(true);
  };

  const handleDropdownLeave = () => {
    closeTimer.current = setTimeout(() => setDropdownOpen(false), 150);
  };

  const navLinkClass = (active: boolean) =>
    `px-3 xl:px-4 py-2.5 rounded-base text-sm font-base no-underline transition-all border-2 inline-block ${
      active
        ? 'text-main-foreground bg-main border-border shadow-shadow'
        : 'text-foreground border-transparent'
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full z-[60] bg-secondary-background border-b-2 border-border shadow-shadow">
      <div className="bg-main text-main-foreground text-[11px] sm:text-xs font-base border-b-2 border-border overflow-hidden whitespace-nowrap">
        <div className="flex items-center max-w-[1280px] mx-auto px-4 sm:px-6 py-1.5">
          <span className="inline-flex items-center gap-1.5 shrink-0 mr-3 font-heading uppercase tracking-wider">
            <Icon name="megaphone" className="text-xs sm:text-sm" /> Latest
          </span>
          <div className={`overflow-hidden flex-1 relative ${!cycleStyles.includes(animStyle) ? 'whitespace-nowrap' : ''}`}>
            {cycleStyles.includes(animStyle) ? (
              <div className={`marquee-${animStyle}`} style={{ animationDuration: `${items.length * 4}s` }}>
                {items.map((text, i) => (
                  <span key={i} className="shrink-0" style={{ animationName: `dyn-${animStyle}`, animationDuration: `${items.length * 4}s`, animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite' }}>{text}</span>
                ))}
              </div>
            ) : animStyle === 'static' ? (
              <div className="marquee-static">
                {items.map((text, i) => (
                  <span key={i} className="flex items-center gap-4 shrink-0 px-2">{text}{i < items.length - 1 ? <span className="opacity-50">&bull;</span> : null}</span>
                ))}
              </div>
            ) : (
              <div className="marquee-scroll">
                {items.map((text, i) => (
                  <span key={i} className="flex items-center gap-4 shrink-0 px-2">{text}<span className="opacity-50">&bull;</span></span>
                ))}
                {items.map((text, i) => (
                  <span key={`dup-${i}`} className="flex items-center gap-4 shrink-0 px-2">{text}<span className="opacity-50">&bull;</span></span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="max-w-[1280px] mx-auto flex items-center justify-between px-4 sm:px-6 py-3 sm:py-3.5">
        <Link
          href="/"
          onClick={() => { closeMenu(); setHash(''); if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="flex items-center gap-2 text-xl sm:text-2xl font-heading text-main no-underline z-50"
        >
          <Image src="/logo.svg" alt="ResultSahulat - BSEK & BIEK Board Result Finder" width="32" height="32" className="h-8 sm:h-9 w-auto rounded-base border-2 border-border" />
          <span className="text-foreground">Result<span className="text-main">Sahulat</span></span>
        </Link>

        <div className="hidden lg:flex items-center gap-6 xl:gap-10">
          <ul className="flex items-center gap-1 list-none m-0 p-0">
            <li>
              <Link href="/" onClick={goHome} className={navLinkClass(isActive('/'))}>Home</Link>
            </li>
            <li className="relative" onMouseEnter={handleDropdownEnter} onMouseLeave={handleDropdownLeave}>
              <button
                onClick={() => setDropdownOpen(prev => !prev)}
                className={`flex items-center gap-1 px-3 xl:px-4 py-2.5 rounded-base text-sm font-base transition-all cursor-pointer border-2 ${
                  isClassActive
                    ? 'text-main-foreground bg-main border-border shadow-shadow'
                    : 'text-foreground bg-transparent border-transparent'
                }`}
              >
                <span>Results</span>
                <Icon name="chevronDown" className={`text-base transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              <ul
                onMouseEnter={handleDropdownEnter}
                onMouseLeave={handleDropdownLeave}
                className={`absolute top-full left-1/2 -translate-x-1/2 min-w-[180px] bg-secondary-background rounded-base p-1 list-none m-0 border-2 border-border shadow-shadow transition-all duration-200 ${
                  dropdownOpen ? 'opacity-100 visible translate-y-2' : 'opacity-0 invisible translate-y-1 pointer-events-none'
                }`}
              >
                {[9, 10, 11, 12].map(c => (
                  <li key={c}>
                    <Link
                      href={`/class${c}`}
                      onClick={() => setDropdownOpen(false)}
                      className={`block px-4 py-2.5 rounded-base text-sm font-base no-underline transition-all border-2 ${
                        isActive(`/class${c}`)
                          ? 'text-main-foreground bg-main border-border'
                          : 'text-foreground border-transparent'
                      }`}
                    >
                      Class {c}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            <li>
              <Link href="/#about" onClick={(e) => scrollToSection(e, 'about')} className={navLinkClass(hash === '#about')}>About</Link>
            </li>
            <li>
              <Link href="/#how" onClick={(e) => scrollToSection(e, 'how')} className={navLinkClass(hash === '#how')}>Guide</Link>
            </li>
            <li>
              <Link href="/#faq" onClick={(e) => scrollToSection(e, 'faq')} className={navLinkClass(hash === '#faq')}>FAQs</Link>
            </li>
            <li>
              <Link href="/history" className={navLinkClass(pathname === '/history')}> History</Link>
            </li>
          </ul>
          <a
            href={process.env.NEXT_PUBLIC_FEEDBACK_URL || "https://forms.gle/16xocSnH1T8tqgRb7"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 xl:px-5 py-2.5 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base no-underline shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
          >
            <Icon name="feedback" className="text-base" />
            <span>Feedback</span>
          </a>
        </div>

        <button
          onClick={() => setMenuOpen(prev => !prev)}
          className="flex items-center justify-center w-11 h-11 bg-secondary-background border-2 border-border rounded-base cursor-pointer z-[70] lg:hidden shadow-shadow text-foreground"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <Icon name={menuOpen ? 'x' : 'menu'} className={`text-xl transition-transform duration-300 ${menuOpen ? 'rotate-90' : ''}`} />
        </button>
      </div>

      <div
        className={`fixed inset-0 bg-overlay z-40 transition-opacity duration-300 lg:hidden ${menuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
        onClick={closeMenu}
      />

      <div
        className={`fixed top-0 right-0 h-dvh w-80 max-w-[85vw] bg-secondary-background z-50 border-l-2 border-border transition-transform duration-300 lg:hidden ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full pt-20 pb-6 overflow-y-auto">
          <ul className="flex flex-col gap-1 px-4 list-none m-0">
            <li>
              <Link
                href="/"
                onClick={goHome}
                className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-base text-sm font-base no-underline transition-all border-2 ${
                  isActive('/')
                    ? 'text-main-foreground bg-main border-border'
                    : 'text-foreground border-transparent'
                }`}
              >
                <Icon name="home" className="text-lg" /> Home
              </Link>
            </li>
            <li>
              <button
                onClick={() => setDropdownOpen(prev => !prev)}
                className={`flex items-center justify-between w-full px-4 py-3.5 rounded-base text-sm font-base transition-all cursor-pointer border-2 ${
                  isClassActive
                    ? 'text-main-foreground bg-main border-border rounded-b-none'
                    : 'text-foreground border-transparent'
                }`}
              >
                <span className="flex items-center gap-3"><Icon name="fileText" className="text-lg" /> Results</span>
                <Icon name="chevronDown" className={`text-lg transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              <div className={`overflow-hidden transition-all duration-200 ${dropdownOpen ? 'max-h-80' : 'max-h-0'}`}>
                <ul className="bg-background border-2 border-t-0 border-border rounded-b-base px-3 pb-3 pt-1 list-none m-0">
                  {[9, 10, 11, 12].map(c => (
                    <li key={c}>
                      <Link
                        href={`/class${c}`}
                        onClick={closeMenu}
                        className={`block px-4 py-3 rounded-base text-sm font-base no-underline mt-1.5 transition-all border-2 ${
                          isActive(`/class${c}`)
                            ? 'text-main-foreground bg-main border-border'
                            : 'text-foreground border-transparent'
                        }`}
                      >
                        Class {c}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            <li>
              <Link href="/#about" onClick={(e) => scrollToSection(e, 'about')} className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-base text-sm font-base no-underline transition-all border-2 ${
                hash === '#about'
                  ? 'text-main-foreground bg-main border-border'
                  : 'text-foreground border-transparent'
              }`}>
                <Icon name="info" className="text-lg" /> About
              </Link>
            </li>
            <li>
              <Link href="/#how" onClick={(e) => scrollToSection(e, 'how')} className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-base text-sm font-base no-underline transition-all border-2 ${
                hash === '#how'
                  ? 'text-main-foreground bg-main border-border'
                  : 'text-foreground border-transparent'
              }`}>
                <Icon name="compass" className="text-lg" /> Guide
              </Link>
            </li>
            <li>
              <Link href="/#faq" onClick={(e) => scrollToSection(e, 'faq')} className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-base text-sm font-base no-underline transition-all border-2 ${
                hash === '#faq'
                  ? 'text-main-foreground bg-main border-border'
                  : 'text-foreground border-transparent'
              }`}>
                <Icon name="helpCircle" className="text-lg" /> FAQs
              </Link>
            </li>
            <li>
              <Link href="/history" onClick={closeMenu} className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-base text-sm font-base no-underline transition-all border-2 ${
                pathname === '/history'
                  ? 'text-main-foreground bg-main border-border'
                  : 'text-foreground border-transparent'
              }`}>
                <Icon name="history" className="text-lg" /> History
              </Link>
            </li>
          </ul>
          <div className="mt-auto px-4 pt-4">
            <a
              href={process.env.NEXT_PUBLIC_FEEDBACK_URL || "https://forms.gle/16xocSnH1T8tqgRb7"}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2.5 w-full py-3.5 text-base font-base text-main-foreground bg-main border-2 border-border rounded-base no-underline shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
            >
              <Icon name="feedback" className="text-lg" /> <span>Feedback</span>
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
