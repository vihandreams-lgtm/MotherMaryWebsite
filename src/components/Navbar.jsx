import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MapPin, BookOpen, Users, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteInfo } from '../lib/site';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'Admissions', path: '/admissions' },
  { name: 'Student Life', path: '/student-life' },
  { name: 'News & Events', path: '/news' },
  { name: 'Contact', path: '/contact' },
];

const css = `
.mm-nav{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm-nav .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
`;

export default function Navbar() {
  const site = useSiteInfo();
  const headerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Tell the rest of the site how tall the menu is right now (it shrinks when you scroll)
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const set = () => document.documentElement.style.setProperty('--nav-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close the menu when the page changes
  useEffect(() => setIsOpen(false), [pathname]);

  // Lock page scroll and allow Escape to close while the menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [isOpen]);

  return (
    <header ref={headerRef} className="mm-nav w-full z-50 fixed top-0">
      <style>{css}</style>

      {/* TOP BAR: slides away once the visitor starts scrolling */}
      <div className={`bg-brand-darkRed text-white text-[11px] md:text-xs font-medium overflow-hidden transition-all duration-300 ${scrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100'}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex justify-between items-center">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5"><MapPin size={12} className="text-[#E4BF6A]" /> {site.address}</span>
            {site.curriculum && <span className="hidden md:flex items-center gap-1.5"><BookOpen size={12} className="text-[#E4BF6A]" /> {site.curriculum}</span>}
          </div>
          <div className="flex items-center gap-5">
            {site.sectionsBadge && <span className="hidden sm:flex items-center gap-1.5"><Users size={12} className="text-[#E4BF6A]" /> {site.sectionsBadge}</span>}
            <a href={`tel:${site.phoneTel}`} className="flex items-center gap-1.5 hover:text-[#E4BF6A] transition-colors">
              <Phone size={12} className="text-[#E4BF6A]" /> <span className="hidden sm:inline">Director {site.directorName}:</span> {site.phone}
            </a>
          </div>
        </div>
      </div>

      {/* MAIN BAR */}
      <div className={`bg-[#FAF6F1] border-b border-black/5 transition-all duration-300 ${scrolled ? 'shadow-lg shadow-black/5 py-2' : 'py-3'}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">

          <Link to="/" className="flex shrink-0 items-center gap-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 rounded-lg">
            <img src={site.logoUrl} alt={`${site.fullName} logo`} className={`object-contain transition-all duration-300 ${scrolled ? 'h-11 w-11' : 'h-12 w-12 md:h-14 md:w-14'}`} />
            <span className="flex flex-col">
              <span className="disp font-bold text-xl sm:text-2xl text-brand-red leading-none whitespace-nowrap">{site.schoolName}</span>
              {site.schoolType && <span className="disp text-sm sm:text-base font-semibold text-[#1C1210] leading-none mt-1.5 whitespace-nowrap">{site.schoolType}</span>}
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Main">
            {navLinks.map((link) => (
              <NavLink key={link.name} to={link.path} end={link.path === '/'} className={({ isActive }) => `relative group whitespace-nowrap text-sm font-semibold transition-colors focus:outline-none focus-visible:text-brand-red ${isActive ? 'text-brand-red' : 'text-[#1C1210] hover:text-brand-red'}`}>
                {({ isActive }) => (
                  <>
                    {link.name}
                    <span className={`absolute -bottom-1.5 left-0 h-[2px] bg-brand-red transition-all duration-300 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center shrink-0 ml-4">
            <Link to="/admissions" className="inline-flex items-center gap-2 whitespace-nowrap bg-brand-red hover:bg-brand-darkRed text-white px-5 xl:px-7 py-2.5 rounded-full font-semibold text-sm shadow-md shadow-red-900/20 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
              Apply now <ArrowRight size={16} />
            </Link>
          </div>

          {/* Mobile button */}
          <button onClick={() => setIsOpen((o) => !o)} aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen} className="lg:hidden p-2 rounded-lg text-[#1C1210] focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU: full-screen panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="lg:hidden fixed inset-x-0 bottom-0 top-[var(--nav-h,88px)] bg-brand-red text-white overflow-y-auto">
            <nav className="px-6 pt-8 pb-10 flex flex-col" aria-label="Mobile">
              {navLinks.map((link, i) => (
                <motion.div key={link.name} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                  <NavLink to={link.path} end={link.path === '/'} className={({ isActive }) => `disp block py-4 text-3xl font-semibold border-b border-white/15 ${isActive ? 'text-[#E4BF6A]' : 'text-white'}`}>
                    {link.name}
                  </NavLink>
                </motion.div>
              ))}
              <div className="mt-10 flex flex-col gap-3">
                <Link to="/admissions" className="text-center bg-[#E4BF6A] text-[#1C1210] px-6 py-4 rounded-full font-bold">Apply now</Link>
                <a href={`tel:${site.phoneTel}`} className="flex items-center justify-center gap-2 border border-white/40 px-6 py-4 rounded-full font-semibold">
                  <Phone size={18} /> Call {site.phone}
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}