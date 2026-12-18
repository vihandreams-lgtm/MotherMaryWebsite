import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useSpring, useReducedMotion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { Trophy, Apple, Palette, Award, Users, Music, Heart, Shirt, X, Maximize2, ArrowRight, Phone, MessageCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';

const featureIcons = [Trophy, Apple, Palette];
const cardIcons = [Award, Users, Music, Heart];
const parseTags = (t) => (Array.isArray(t) ? t : String(t || '').split(',').map((s) => s.trim()).filter(Boolean));
const pics = (a) => a.photos || (a.photo ? [{ src: a.photo, alt: a.alt || a.title || '' }] : []);

const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.1 * i, ease } });
const dots = 'absolute inset-0 opacity-[0.1] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]';
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.6'/></svg>")`;
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.mm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes mm-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.mm-track{animation:mm-marquee 32s linear infinite}
@media (prefers-reduced-motion:reduce){.mm-track{animation:none}}
.mm-sheen{position:relative;overflow:hidden}
.mm-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(251,191,36,.5) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.mm-sheen:hover::after{transform:translateX(120%)}
html{scroll-behavior:smooth}
@keyframes mm-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes mm-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.mm-in{animation:mm-in .45s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.mm-in{animation:none}}
`;

function Eyebrow({ n, children, light, on }) {
  return (
    <div className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${light ? 'text-amber-300' : 'text-amber-700'}`}>
      <span className={`tabular-nums transition-all duration-300 ${on ? 'scale-110 rounded-full bg-brand-red px-2.5 py-0.5 text-white' : ''}`}>{n}</span>
      <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="h-px w-10 origin-left bg-current opacity-60" />
      <span>{children}</span>
    </div>
  );
}
function Reveal({ children, delay = 0 }) {
  return <span className="block overflow-hidden pb-1"><motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay, ease }}>{children}</motion.span></span>;
}
function Photo({ src, alt, icon: Icon, className = '', style, motionProps }) {
  const [bad, setBad] = useState(false);
  useEffect(() => { setBad(false); }, [src]);
  if (!src || bad) return <div className={`flex items-center justify-center bg-brand-red ${className}`}><Icon className="h-12 w-12 text-white/70" /></div>;
  return <motion.img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} style={style} className={className} {...motionProps} />;
}
function Slider({ a, onOpen, className = '', shift, badge }) {
  const list = pics(a);
  const n = list.length;
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const FallbackIcon = a.icon || Trophy;
  if (!n) {
    return (
      <div className={`flex items-center justify-center bg-brand-red ${className}`}>
        <FallbackIcon className="h-12 w-12 text-white/70" />
      </div>
    );
  }
  const safeI = i % n;
  const go = (d) => setI((v) => (v + d + n) % n);
  return (
    <div onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} className={`group relative overflow-hidden ${className}`}>
      <motion.div style={shift} className="absolute inset-0">
        {list.map((p, k) => (
          <div key={`${p.src}-${k}`} aria-hidden={k !== safeI} className={`absolute inset-0 transition-opacity duration-1000 ${k === safeI ? 'opacity-100' : 'opacity-0'}`}>
            <Photo src={p.src} alt={p.alt} icon={FallbackIcon} className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-linear ${k === safeI ? 'scale-[1.06]' : 'scale-100'}`} />
          </div>
        ))}
      </motion.div>
      <button type="button" onClick={() => onOpen({ ...a, pics: list, i: safeI })} aria-label={`Enlarge photo: ${list[safeI].alt}`} className="absolute inset-0 z-10 cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-red-300" />
      <span className="pointer-events-none absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-red opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100"><Maximize2 size={15} /></span>
      {badge && <span className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1C1210]">{badge}</span>}
      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-red opacity-0 shadow-lg transition-opacity hover:bg-white focus:opacity-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 group-hover:opacity-100"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-red opacity-0 shadow-lg transition-opacity hover:bg-white focus:opacity-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 group-hover:opacity-100"><ChevronRight size={18} /></button>
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {list.map((p, k) => (
              <button key={`${p.src}-${k}`} type="button" onClick={() => setI(k)} aria-label={`Show photo ${k + 1} of ${n}`} aria-current={k === safeI} className="relative h-2 w-8 overflow-hidden rounded-full bg-white/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                {k < safeI && <span className="absolute inset-0 bg-white" />}
                {k === safeI && <span key={safeI} onAnimationEnd={() => go(1)} style={reduce ? undefined : { animation: 'mm-fill 4.5s linear forwards', animationPlayState: hold ? 'paused' : 'running' }} className={`absolute inset-0 origin-left bg-white ${reduce ? '' : 'scale-x-0'}`} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
function Frame({ a, onOpen, className, badge }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-7%', '7%']);
  return (
    <motion.div ref={ref} initial={{ clipPath: 'inset(0 100% 0 0 round 20px)' }} whileInView={{ clipPath: 'inset(0 0% 0 0 round 20px)' }} viewport={{ once: true }} transition={{ duration: 1.1, ease }} className={`relative overflow-hidden shadow-xl ${className}`}>
      <Slider a={a} onOpen={onOpen} badge={badge} className="h-full w-full" shift={{ y, scale: 1.12 }} />
    </motion.div>
  );
}
function Tilt({ children, className }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 20 });
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5); };
  return <motion.div onMouseMove={reduce ? undefined : move} onMouseLeave={() => { x.set(0); y.set(0); }} style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900 }} className={className}>{children}</motion.div>;
}
function Seg({ options, value, onChange, id }) {
  return (
    <div role="tablist" className="inline-flex rounded-full bg-black/[0.06] p-1">
      {options.map(([key, label]) => (
        <button key={key} role="tab" aria-selected={value === key} onClick={() => onChange(key)} className="relative rounded-full px-5 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red">
          {value === key && <motion.span layoutId={id} transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-red" />}
          <span className={`relative z-10 transition-colors ${value === key ? 'text-white' : 'text-[#1C1210]'}`}>{label}</span>
        </button>
      ))}
    </div>
  );
}

export default function StudentLife() {
  const site = useSiteInfo();
  const p = usePage('studentLife', pageDefaults.studentLife);
  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber;

  const features = (Array.isArray(p.features) ? p.features : []).filter((f) => f && f.title).map((f, idx) => ({
    id: f.id || `feature-${idx}`,
    title: f.title,
    icon: featureIcons[idx % featureIcons.length],
    photos: [f.photo1, f.photo2].filter(Boolean).map((src) => ({ src: cdn(src, 1600), alt: f.title })),
    text: f.text,
    tags: parseTags(f.tags),
  }));

  const cards = (Array.isArray(p.cards) ? p.cards : []).filter((c) => c && c.title).map((c, idx) => ({
    id: c.id || `card-${idx}`,
    title: c.title,
    icon: cardIcons[idx % cardIcons.length],
    photo: c.photo ? cdn(c.photo, 1000) : '',
    alt: c.title,
    text: c.text,
    tags: parseTags(c.tags),
  }));

  const uniform = {
    official: {
      photos: [p.uniformOfficialPhoto1, p.uniformOfficialPhoto2].filter(Boolean).map((src) => ({ src: cdn(src, 1200), alt: 'Official school uniform' })),
      text: p.uniformOfficialText,
    },
    sportswear: {
      boys: {
        photos: [p.uniformBoysPhoto1, p.uniformBoysPhoto2].filter(Boolean).map((src) => ({ src: cdn(src, 1200), alt: 'Boys sportswear' })),
        text: p.uniformBoysText,
      },
      girls: {
        photos: [p.uniformGirlsPhoto1, p.uniformGirlsPhoto2].filter(Boolean).map((src) => ({ src: cdn(src, 1200), alt: 'Girls sportswear' })),
        text: p.uniformGirlsText,
      },
    },
  };

  const navItems = [...features, ...cards].map((a) => [a.id, a.title]).concat([['uniform', 'School uniform']]);
  const num = (id) => String(Math.max(1, navItems.findIndex(([x]) => x === id) + 1)).padStart(2, '0');
  const names = [...features, ...cards].map((a) => a.title).concat('School uniform');

  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const y1 = useTransform(scrollY, [0, 700], [0, reduce ? 0 : -80]);
  const y2 = useTransform(scrollY, [0, 700], [0, reduce ? 0 : 60]);
  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(255,255,255,0.16), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const [spy, setSpy] = useState(navItems[0]?.[0] || 'uniform');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSpy(e.target.id)), { rootMargin: '-35% 0px -60% 0px' });
    navItems.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [navItems.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  useEffect(() => {
    const el = document.getElementById(`chip-${spy}`); const box = el?.parentElement;
    if (!el || !box) return;
    const r = el.getBoundingClientRect(), c = box.getBoundingClientRect();
    box.scrollBy({ left: r.left - c.left - (c.width - r.width) / 2, behavior: 'smooth' });
  }, [spy]);

  const [box, setBox] = useState(null);
  const step = (d) => setBox((b) => (b ? { ...b, i: (b.i + d + b.pics.length) % b.pics.length } : b));
  useEffect(() => {
    if (!box) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setBox(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [box]);

  const [kit, setKit] = useState('boys');
  const heroImg1 = features[0]?.photos[0]?.src || cdn(p.uniformOfficialPhoto1, 1200);
  const heroImg2 = features[2]?.photos[0]?.src || features[0]?.photos[1]?.src || cdn(p.uniformBoysPhoto1, 1200);

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-amber-300 z-[60]" aria-hidden="true" />
      <div className="mm bg-[#FAF6F1] text-[#1C1210] overflow-hidden">

        {/* HERO */}
        <section onMouseMove={onMove} className="relative bg-brand-red text-white pt-32 lg:pt-36 pb-16 lg:pb-24 overflow-hidden">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <motion.div style={{ background: spot }} className="absolute inset-0 pointer-events-none" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-semibold tracking-wide text-red-50">
                <Link to="/" className="hover:text-amber-300 transition-colors">Home</Link><ChevronRight size={13} /><span className="text-amber-300">Student life</span>
              </nav>
              <h1 className="disp mt-6 text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.05]">
                <Reveal>Student life at</Reveal>
                <Reveal delay={0.1}><span className="text-amber-300 italic">{site.schoolName}</span></Reveal>
                {site.schoolType && <Reveal delay={0.2}>{site.schoolType}</Reveal>}
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }} className="mt-6 max-w-lg text-base lg:text-lg leading-relaxed text-red-50/90">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.65, ease }} className="mt-8 flex flex-wrap gap-3">
                {navItems[0] && <button onClick={() => go(navItems[0][0])} className="mm-sheen inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-red shadow-lg transition-colors hover:bg-amber-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Explore student life <ArrowRight size={16} /></button>}
                <Link to="/admissions" className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Apply for admission</Link>
              </motion.div>
            </div>

            {/* photo collage */}
            <div className="relative h-[380px] sm:h-[460px] lg:col-span-6">
              <motion.div style={{ y: y1 }} className="absolute right-0 top-0 h-[78%] w-[68%] rotate-2 overflow-hidden rounded-2xl shadow-2xl">
                <Photo src={heroImg1} alt={p.heroTag1 || 'Student life'} icon={Trophy} className="h-full w-full object-cover" />
              </motion.div>
              <motion.div style={{ y: y2 }} className="absolute bottom-0 left-0 h-[52%] w-[48%] -rotate-6 rounded-2xl bg-white p-2 pb-6 shadow-2xl">
                <Photo src={heroImg2} alt={p.heroTag2 || 'Student activities'} icon={Palette} className="h-full w-full rounded-lg object-cover" />
              </motion.div>
              {p.heroTag1 && <motion.span animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }} className="absolute left-2 top-10 rounded-full bg-amber-300 px-4 py-2 text-xs font-bold text-[#1C1210] shadow-lg">{p.heroTag1}</motion.span>}
              {p.heroTag2 && <motion.span animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }} className="absolute bottom-24 right-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-red shadow-lg">{p.heroTag2}</motion.span>}
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="overflow-hidden bg-amber-300 py-4 text-[#1C1210]" aria-hidden="true">
          <div className="mm-track flex w-max whitespace-nowrap">
            {[0, 1, 2, 3].map((n) => names.map((t) => (
              <span key={`${n}-${t}`} className="disp flex items-center gap-10 px-5 text-xl italic sm:text-2xl">{t} <span className="not-italic text-brand-red">✦</span></span>
            )))}
          </div>
        </div>

        {/* STICKY GUIDE */}
        <div className="sticky top-[var(--nav-h,84px)] z-40 border-b border-black/10 bg-[#FAF6F1]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="mr-2 flex shrink-0 items-baseline gap-1 border-r border-black/10 pr-4" aria-hidden="true">
              <span key={spy} className="mm-in disp text-2xl font-semibold tabular-nums text-brand-red">{num(spy)}</span>
              <span className="text-xs font-semibold tabular-nums text-[#5B4A46]">/ {String(navItems.length).padStart(2, '0')}</span>
            </div>
            {navItems.map(([id, label]) => (
              <button key={id} id={`chip-${id}`} onClick={() => go(id)} aria-current={spy === id ? 'true' : undefined} className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${spy === id ? 'text-white' : 'hover:text-brand-red'}`}>
                {spy === id && <motion.span layoutId="spy" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-red" />}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* FEATURE ROWS */}
        {features.map((a, i) => (
          <section key={a.id} id={a.id} className={`scroll-mt-36 py-14 lg:py-20 ${i % 2 ? 'bg-white' : ''}`}>
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
              <div className={`lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}>
                <Frame a={a} onOpen={setBox} className="h-[300px] rounded-[20px] sm:h-[380px] lg:h-[440px]" />
              </div>
              <motion.div {...inView(1)} className="lg:col-span-5">
                <Eyebrow n={num(a.id)} on={spy === a.id}>{a.title}</Eyebrow>
                <h2 className="disp mt-4 text-3xl font-medium leading-tight md:text-4xl">{a.title}</h2>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#5B4A46] lg:text-base">{a.text}</p>
                {a.tags.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {a.tags.map((t) => <li key={t} className="rounded-full border border-brand-red/30 bg-red-50 px-4 py-1.5 text-xs font-semibold text-brand-red">{t}</li>)}
                  </ul>
                )}
              </motion.div>
            </div>
          </section>
        ))}

        {/* CARDS */}
        {cards.length > 0 && (
          <section className="relative overflow-hidden bg-brand-red py-16 text-white lg:py-24">
            <div className={dots} aria-hidden="true" />
            <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
            <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <Eyebrow n={`${String(features.length + 1).padStart(2, '0')} to ${String(features.length + cards.length).padStart(2, '0')}`} light>More ways to shine</Eyebrow>
              <h2 className="disp mt-4 max-w-xl text-3xl font-medium leading-tight md:text-4xl">Every child finds something they love</h2>
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((c, i) => {
                  const Icon = c.icon;
                  return (
                    <motion.div key={c.id} {...inView(i % 4)}>
                      <Tilt className="h-full">
                        <article id={c.id} className="group flex h-full scroll-mt-40 flex-col overflow-hidden rounded-2xl bg-white text-[#1C1210] shadow-2xl shadow-black/20">
                          <div className="relative h-44">
                            <Slider a={c} onOpen={setBox} className="h-full w-full" />
                            <span className="pointer-events-none absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white shadow-lg"><Icon size={16} /></span>
                            <span className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white">{num(c.id)}</span>
                          </div>
                          <div className="flex flex-1 flex-col p-5">
                            <h3 className="disp text-xl font-medium">{c.title}</h3>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5B4A46]">{c.text}</p>
                            {c.tags.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5">{c.tags.map((t) => <li key={t} className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-semibold text-brand-red">{t}</li>)}</ul>}
                          </div>
                        </article>
                      </Tilt>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* UNIFORM */}
        <section id="uniform" className="scroll-mt-36 py-16 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Eyebrow n={num('uniform')} on={spy === 'uniform'}>School uniform</Eyebrow>
            <h2 className="disp mt-4 max-w-xl text-3xl font-medium leading-tight md:text-4xl">Smart, comfortable and worn with pride</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <motion.article {...inView()} className="overflow-hidden rounded-2xl border border-black/10 bg-white">
                <Frame a={{ ...uniform.official, icon: Shirt, title: 'Official school uniform' }} onOpen={setBox} badge="Official" className="h-64 rounded-none" />
                <div className="p-6">
                  <h3 className="disp text-2xl font-medium">Official school uniform</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#5B4A46]">{uniform.official.text}</p>
                </div>
              </motion.article>
              <motion.article {...inView(1)} className="overflow-hidden rounded-2xl border border-black/10 bg-white">
                <Frame key={kit} a={{ ...uniform.sportswear[kit], icon: Shirt, title: `Sportswear for ${kit}` }} onOpen={setBox} badge={kit === 'boys' ? 'Boys' : 'Girls'} className="h-64 rounded-none" />
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="disp text-2xl font-medium">Sportswear</h3>
                    <Seg id="kit" value={kit} onChange={setKit} options={[['boys', 'Boys'], ['girls', 'Girls']]} />
                  </div>
                  <p key={kit} className="mm-in mt-3 text-[15px] leading-relaxed text-[#5B4A46]">{uniform.sportswear[kit].text}</p>
                </div>
              </motion.article>
            </div>
            <p className="mt-6 text-sm text-[#5B4A46]">Questions about sizes or where to buy? <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello, I have a question about the school uniform.')}`} target="_blank" rel="noreferrer" className="font-semibold text-brand-red underline underline-offset-4">Ask us on WhatsApp</a>.</p>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-brand-red text-white">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <motion.div {...inView()} className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 lg:py-16">
            <div>
              <h2 className="disp text-3xl font-medium leading-tight md:text-4xl">{p.ctaTitle}</h2>
              <p className="mt-3 max-w-md text-red-50">{p.ctaText}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/admissions" className="mm-sheen inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-red shadow-lg transition-colors hover:bg-amber-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Apply now <ArrowRight size={16} /></Link>
              <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><Phone size={16} /> {PHONE_LABEL}</a>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><MessageCircle size={16} /> WhatsApp</a>
            </div>
          </motion.div>
        </section>
      </div>

      {/* LIGHTBOX */}
      <AnimatePresence>
        {box && (
          <motion.div role="dialog" aria-modal="true" aria-label={box.title || 'Photo viewer'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBox(null)} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
            <motion.figure initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.3, ease }} onClick={(e) => e.stopPropagation()} className="w-full max-w-5xl">
              <img key={box.pics[box.i].src} src={box.pics[box.i].src} alt={box.pics[box.i].alt} className="mm-in max-h-[72vh] w-full rounded-xl object-contain" />
              {box.title && <figcaption className="mt-4 text-center text-white"><b className="disp text-xl font-medium">{box.title}</b><p className="mx-auto mt-1 max-w-xl text-sm text-white/80">{box.text}</p></figcaption>}
            </motion.figure>
            <button aria-label="Close photo" onClick={() => setBox(null)} className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-red shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><X size={20} /></button>
            {box.pics.length > 1 && (
              <>
                <button aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-red shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><ChevronLeft size={22} /></button>
                <button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-red shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><ChevronRight size={22} /></button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}