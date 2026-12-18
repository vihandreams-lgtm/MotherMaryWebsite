// src/components/ui.jsx
// The shared pieces of the Mother Mary design. Every page imports these, so a design tweak is made ONCE here.
import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Image as ImageIcon } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1];

// Small numbered label with a hairline that draws itself. `on` turns the number into a live badge.
export function Eyebrow({ n, children, light, on }) {
  return (
    <div className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${light ? 'text-amber-300' : 'text-amber-700'}`}>
      <span className={`tabular-nums transition-all duration-300 ${on ? `scale-110 rounded-full px-2.5 py-0.5 ${light ? 'bg-white text-brand-red' : 'bg-brand-red text-white'}` : ''}`}>{n}</span>
      <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="h-px w-10 origin-left bg-current opacity-60" />
      <span>{children}</span>
    </div>
  );
}

// Text rises out of a mask, line by line
export function Reveal({ children, delay = 0 }) {
  return (
    <span className="block overflow-hidden pb-1">
      <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay, ease }}>{children}</motion.span>
    </span>
  );
}

// Curved edge between a light section and a red one
export function Wave({ flip }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={`block h-8 w-full md:h-14 ${flip ? 'rotate-180' : ''}`} aria-hidden="true">
      <path className="fill-brand-red" d="M0,30 C240,62 480,0 720,26 C960,50 1200,6 1440,30 L1440,60 L0,60 Z" />
    </svg>
  );
}

// Card that tilts toward the cursor
export function Tilt({ children, className, strength = 5 }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [strength, -strength]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-strength, strength]), { stiffness: 200, damping: 20 });
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5); };
  return <motion.div onMouseMove={reduce ? undefined : move} onMouseLeave={() => { x.set(0); y.set(0); }} style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900 }} className={className}>{children}</motion.div>;
}

// Every photo on the site goes through this. A missing or broken photo becomes a red tile with an icon,
// so the layout never collapses and no one ever sees a broken-image icon.
export function Photo({ src, alt = '', icon: Icon = ImageIcon, className = '', style, ...rest }) {
  const [bad, setBad] = useState(false);
  useEffect(() => { setBad(false); }, [src]);
  if (!src || bad) return <div role="img" aria-label={alt} className={`flex items-center justify-center bg-brand-red ${className}`}><Icon className="h-10 w-10 text-white/70" /></div>;
  return <motion.img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBad(true)} style={style} className={className} {...rest} />;
}

// Sets the browser-tab title and the search-engine description for a page.
export function usePageMeta(title, description) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      let m = document.querySelector('meta[name="description"]');
      if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
      m.content = description;
    }
  }, [title, description]);
}