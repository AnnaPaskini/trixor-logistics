import { Menu, Phone, X, ChevronDown } from 'lucide-react';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const languages = [
    { code: 'en', flag: 'gb' },
    { code: 'cs', flag: 'cz' },
    { code: 'de', flag: 'de' },
    { code: 'ru', flag: 'ru' }
  ];

  const currentFlag = languages.find(l => l.code === i18n.resolvedLanguage)?.flag || 'gb';

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    
    // If it's a page route (not an anchor)
    if (href.startsWith('/') && !href.includes('#')) {
      navigate(href);
      setIsMobileMenuOpen(false);
      return;
    }

    // Handle anchor links
    const [path, anchor] = href.split('#');
    
    // If we're not on the home page, navigate there first
    if (location.pathname !== '/' && path === '/') {
      navigate('/');
      // Wait for navigation, then scroll
      setTimeout(() => {
        const element = document.getElementById(anchor);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      // We're already on the right page, just scroll
      const element = document.getElementById(anchor);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    
    setIsMobileMenuOpen(false);
  };

  // Keep the hero transparent only at the very top. No animation may override
  // the solid background while the navigation is above light sections.
  useLayoutEffect(() => {
    const syncHeader = () => setIsScrolled(window.scrollY > 0);
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('pageshow', syncHeader);
    return () => {
      window.removeEventListener('scroll', syncHeader);
      window.removeEventListener('pageshow', syncHeader);
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeMenus = () => {
      setIsMobileMenuOpen(false);
      setLangOpen(false);
    };
    desktop.addEventListener('change', closeMenus);
    return () => desktop.removeEventListener('change', closeMenus);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langOpen && !(e.target as Element).closest('.lang-dropdown')) {
        setLangOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [langOpen]);

  const navLinks = [
    { name: t('nav.equipment'), href: '/#equipment' },
    { name: t('nav.lanes'), href: '/#lanes' },
    { name: t('nav.fleet'), href: '/#fleet' },
    { name: t('nav.careers'), href: '/careers' },
    { name: t('nav.contact'), href: '/#contact' },
  ];

  const solid = isScrolled || isMobileMenuOpen || langOpen || location.pathname !== '/';

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 ${solid ? 'bg-neutral-900 shadow-md' : 'bg-transparent'}`}
    >
      <div className="site-nav-inner mx-auto w-full max-w-screen-2xl px-4 md:px-8">
        <div className="flex items-center justify-between gap-4 w-full h-full">
        {/* Logo */}
        <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 group flex-shrink-0">
          <div className="w-10 h-10 bg-primary flex items-center justify-center font-black text-white text-2xl tracking-tighter group-hover:bg-primary-dark transition-colors">
            T
          </div>
          <div className="font-black text-xl tracking-tighter uppercase text-white">
            Trixor<span className="text-primary">.</span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-[clamp(1rem,1.65vw,1.5rem)]">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-[clamp(0.75rem,1.08vw,0.875rem)] font-bold uppercase tracking-wider text-white/90 hover:text-white transition-colors whitespace-nowrap"
            >
              {link.name}
            </a>
          ))}
        </div>
          
        {/* Right Side: Language Dropdown + CTA */}
        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
          {/* Desktop Language Dropdown */}
          <div className="relative lang-dropdown">
            <button 
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 p-2 rounded hover:bg-white/10 transition-colors"
            >
              <img 
                src={`https://flagcdn.com/w20/${currentFlag}.png`}
                srcSet={`https://flagcdn.com/w40/${currentFlag}.png 2x`}
                width="20"
                alt={i18n.resolvedLanguage}
                className="rounded-sm"
              />
              <ChevronDown size={14} className={`text-white transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {langOpen && (
              <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-xl py-2 min-w-[140px] z-50">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      i18n.changeLanguage(lang.code);
                      setLangOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-100 transition-colors ${
                      i18n.resolvedLanguage === lang.code ? 'bg-neutral-50 font-semibold' : ''
                    }`}
                  >
                    <img 
                      src={`https://flagcdn.com/w20/${lang.flag}.png`}
                      srcSet={`https://flagcdn.com/w40/${lang.flag}.png 2x`}
                      width="20"
                      alt={lang.code}
                      className="rounded-sm"
                    />
                    <span className="text-neutral-700 text-sm uppercase font-medium">{lang.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <a
            href="/#contact"
            onClick={(e) => handleNavClick(e, '/#contact')}
            className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 xl:px-5 py-2 text-xs xl:text-sm font-bold uppercase tracking-wide transition-colors whitespace-nowrap"
          >
            <Phone size={16} />
            <span>{t('nav.requestRate')}</span>
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          className="lg:hidden text-white min-h-11 min-w-11 flex items-center justify-center"
          aria-label={t('nav.menu')}
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="site-nav-panel lg:hidden absolute top-full left-0 w-full bg-neutral-900 border-t border-neutral-800 px-4 py-5 sm:px-6 flex flex-col gap-5 overflow-y-auto overscroll-contain shadow-xl">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-lg font-bold uppercase tracking-wider text-white hover:text-primary"
            >
              {link.name}
            </a>
          ))}
          
          {/* Mobile Language Selector */}
          <div className="grid grid-cols-4 gap-2 pt-4 border-t border-neutral-800">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  i18n.changeLanguage(lang.code);
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center justify-center gap-2 min-h-11 rounded transition-colors ${
                  i18n.resolvedLanguage === lang.code
                    ? 'bg-primary text-white' 
                    : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                }`}
              >
                <img 
                  src={`https://flagcdn.com/w20/${lang.flag}.png`}
                  srcSet={`https://flagcdn.com/w40/${lang.flag}.png 2x`}
                  width="18"
                  alt={lang.code}
                  className="rounded-sm"
                />
                <span className="text-xs uppercase font-bold">{lang.code}</span>
              </button>
            ))}
          </div>
          
          <a
            href="/#contact"
            onClick={(e) => handleNavClick(e, '/#contact')}
            className="w-full text-center bg-primary hover:bg-primary-dark text-white px-5 py-4 font-bold uppercase tracking-wide"
          >
            {t('nav.requestRate')}
          </a>
        </div>
      )}
    </nav>
  );
};

export default Navbar;