import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useSpring, useReducedMotion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { MapPin, Users, GraduationCap, BookOpen, ArrowRight, Phone, ChevronRight, Baby, Trophy } from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';

const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.6'/></svg>")`;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.mm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes mm-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.mm-sheen{position:relative;overflow:hidden}
.mm-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(251,191,36,.5) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.mm-sheen:hover::after{transform:translateX(120%)}
`;

const initialsOf = (name) =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'MM';

const teacherIcons = { kg: Baby, class: GraduationCap, co: Trophy };

const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.1 * i, ease } });
const slide = (dir = 1) => ({ initial: { opacity: 0, x: dir * 60 }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.9, ease } });
const dots = 'absolute inset-0 opacity-[0.1] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]';

// Small numbered label with a hairline that draws itself
function Eyebrow({ n, children, light }) {
  return (
    <div className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${light ? 'text-amber-300' : 'text-amber-700'}`}>
      <span className="tabular-nums">{n}</span>
      <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="h-px w-10 origin-left bg-current opacity-60" />
      <span>{children}</span>
    </div>
  );
}

// Text rises out of a mask, line by line
function Reveal({ children, delay = 0 }) {
  return (
    <span className="block overflow-hidden pb-1">
      <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay, ease }}>{children}</motion.span>
    </span>
  );
}

// Image wipes in, then drifts slowly inside its frame as you scroll
function ParallaxImg({ src, alt, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-10%', '10%']);
  return (
    <motion.div ref={ref} initial={{ clipPath: 'inset(0 100% 0 0 round 20px)' }} whileInView={{ clipPath: 'inset(0 0% 0 0 round 20px)' }} viewport={{ once: true }} transition={{ duration: 1.1, ease }} className={`overflow-hidden ${className}`}>
      <motion.img src={src} alt={alt} style={{ y, scale: 1.2 }} className="w-full h-full object-cover" />
    </motion.div>
  );
}

// Words light up one by one as you scroll through a paragraph
function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">{children}</motion.span>;
}
function RevealText({ text, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.55'] });
  const words = String(text || '').split(' ');
  return <p ref={ref} className={className}>{words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}</p>;
}

export default function About() {
  const site = useSiteInfo();
  const p = usePage('about', pageDefaults.about);

  const facts = [
    { icon: MapPin, label: 'Where', text: site.address },
    p.sectionsText && { icon: Users, label: 'Sections', text: p.sectionsText },
    p.levelsText && { icon: GraduationCap, label: 'Levels', text: p.levelsText },
    site.curriculum && { icon: BookOpen, label: 'Curriculum', text: site.curriculum },
  ].filter(Boolean);

  const values = Array.isArray(p.values) ? p.values : [];
  const leaders = (Array.isArray(p.leaders) ? p.leaders : []).map((ld) => {
    const isDir = String(ld.role || '').toLowerCase().includes('director') && !String(ld.role || '').toLowerCase().includes('deputy');
    const name = ld.name || (isDir ? site.directorName : ld.role);
    return { ...ld, name, initials: initialsOf(name) };
  });
  const teachers = Array.isArray(p.teachers) ? p.teachers : [];
  const mottoWords = String(site.motto || '').trim().split(/\s+/).filter(Boolean);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const safeIdx = teachers.length ? activeIdx % teachers.length : 0;
  const t = teachers[safeIdx];
  const TIcon = t ? (teacherIcons[t.key] || GraduationCap) : GraduationCap;
  const next = () => teachers.length > 1 && setActiveIdx((i) => (i + 1) % teachers.length);

  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const y1 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -100]);

  // Soft light that follows the cursor across the hero
  const mx = useMotionValue(380);
  const my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(255,255,255,0.16), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-amber-300 z-[60]" aria-hidden="true" />
      <div className="mm bg-[#FAF6F1] text-[#1C1210] overflow-hidden">

        {/* HERO */}
        <section onMouseMove={onMove} className="relative bg-brand-red text-white pt-32 lg:pt-36 pb-16 lg:pb-20 overflow-hidden">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <motion.div style={{ background: spot }} className="absolute inset-0 pointer-events-none" aria-hidden="true" />
          <motion.div style={{ y: y1 }} className="absolute right-[12%] top-24 w-16 h-16 rounded-full border border-amber-300/60" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <div className="lg:col-span-7">
              <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-semibold tracking-wide text-red-50">
                <Link to="/" className="hover:text-amber-300 transition-colors">Home</Link><ChevronRight size={13} /><span className="text-amber-300">About us</span>
              </motion.nav>
              <h1 className="disp mt-6 text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.05]">
                <Reveal>About</Reveal>
                <Reveal delay={0.1}><span className="text-amber-300 italic">{site.schoolName}</span></Reveal>
                {site.schoolType && <Reveal delay={0.2}>{site.schoolType}</Reveal>}
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }} className="mt-6 text-base lg:text-lg text-red-50/90 leading-relaxed max-w-lg">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.65, ease }} className="mt-8 flex flex-wrap gap-3">
                <Link to="/admissions" className="mm-sheen inline-flex items-center gap-2 bg-white text-brand-red px-6 py-3 rounded-full text-sm font-bold shadow-lg transition-colors hover:bg-amber-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Apply for admission <ArrowRight size={16} /></Link>
                <Link to="/contact" className="inline-flex items-center px-6 py-3 rounded-full text-sm font-semibold border border-white/40 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Visit us</Link>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="lg:col-span-5 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-md p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">At a glance</p>
              <ul className="mt-3 divide-y divide-white/15">
                {facts.map(({ icon: Icon, label, text }) => (
                  <li key={label} className="py-3 flex gap-3 items-start">
                    <Icon className="w-4 h-4 mt-1 shrink-0 text-amber-300" />
                    <span className="text-sm leading-snug"><b className="block text-[11px] font-semibold uppercase tracking-widest text-red-100">{label}</b>{text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* 01 WELCOME */}
        <section className="py-16 lg:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5 relative">
              <motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.4, ease }} className="absolute -left-3 top-6 bottom-[-12px] w-1 origin-top bg-brand-red rounded-full" aria-hidden="true" />
              <ParallaxImg src={cdn(p.welcomePhoto, 1400)} alt={`Pupils at ${site.fullName}`} className="relative h-[360px] lg:h-[440px] shadow-xl" />
            </div>
            <motion.div {...inView(1)} className="lg:col-span-7">
              <Eyebrow n="01">Welcome</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-medium leading-tight">{p.welcomeTitle}</h2>
              <div className="mt-5 space-y-4 text-[15px] lg:text-base text-[#5B4A46] leading-relaxed max-w-xl">
                {p.welcomeP1 && <p className="first-letter:disp first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-brand-red">{p.welcomeP1}</p>}
                {p.welcomeP2 && <p>{p.welcomeP2}</p>}
                {p.welcomeStory && <p className="whitespace-pre-line">{p.welcomeStory}</p>}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 02 MISSION | 03 VISION */}
        <section className="grid md:grid-cols-2">
          <motion.article {...slide(-1)} className="bg-white p-8 sm:p-12 lg:p-16">
            <Eyebrow n="02">Our mission</Eyebrow>
            <p className="disp mt-5 text-xl md:text-2xl font-normal leading-snug">{p.mission}</p>
          </motion.article>
          <motion.article {...slide(1)} className="relative bg-brand-red text-white p-8 sm:p-12 lg:p-16 overflow-hidden">
            <div className={dots} aria-hidden="true" />
            <div className="relative">
              <Eyebrow n="03" light>Our vision</Eyebrow>
              <p className="disp mt-5 text-xl md:text-2xl font-normal leading-snug">{p.vision}</p>
            </div>
          </motion.article>
        </section>

        {/* 04 MOTTO */}
        <section className="py-16 lg:py-24 text-center">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex justify-center"><Eyebrow n="04">Our motto</Eyebrow></div>
            <p className="disp mt-6 text-4xl md:text-6xl font-medium italic leading-[1.08] text-brand-red" aria-label={site.motto}>
              {mottoWords.map((w, i) => (
                <motion.span key={`${w}-${i}`} aria-hidden="true" initial={{ opacity: 0, y: 40, rotate: -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.14 * i, ease }} className="inline-block mr-[0.25em]">{w}</motion.span>
              ))}
            </p>
            <RevealText key={p.mottoText} className="mt-7 text-base md:text-lg text-[#1C1210] leading-relaxed max-w-2xl mx-auto" text={p.mottoText} />
          </div>
        </section>

        {/* 05 VALUES */}
        {values.length > 0 && (
          <section className="relative bg-brand-red text-white py-16 lg:py-24 overflow-hidden">
            <div className={dots} aria-hidden="true" />
            <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="05" light>Our values</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-medium max-w-xl leading-tight">The values we live by at {site.fullName}</h2>
              <ul className="mt-10 border-b border-white/25">
                {values.map(({ title, text }, i) => (
                  <motion.li key={`${title}-${i}`} {...inView(i % 2)} className="group relative overflow-hidden border-t border-white/25">
                    <span className="absolute inset-0 bg-white origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" aria-hidden="true" />
                    <div className="relative grid grid-cols-12 items-center gap-x-4 gap-y-1 px-2 md:px-6 py-5 group-hover:text-brand-red transition-colors duration-300">
                      <span className="col-span-2 md:col-span-1 text-xs font-semibold tabular-nums text-amber-300 group-hover:text-amber-700 transition-colors">{String(i + 1).padStart(2, '0')}</span>
                      <h3 className="disp col-span-10 md:col-span-4 text-2xl md:text-[1.7rem] font-medium">{title}</h3>
                      <p className="col-span-10 col-start-3 md:col-start-auto md:col-span-6 text-sm md:text-[15px] text-red-50 group-hover:text-[#5B4A46] transition-colors">{text}</p>
                      <ArrowRight className="hidden md:block col-span-1 justify-self-end w-5 h-5 opacity-0 -translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* 06 LEADERS */}
        {leaders.length > 0 && (
          <section className="py-16 lg:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="06">Messages</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-medium max-w-xl leading-tight">Messages from our leaders</h2>
              <div className="mt-10 grid lg:grid-cols-2 gap-5">
                {leaders.map((ld, i) => (
                  <motion.figure key={`${ld.role}-${i}`} {...slide(i % 2 ? 1 : -1)} className="relative rounded-2xl bg-white border border-black/10 p-7 lg:p-8 overflow-hidden hover:shadow-xl hover:shadow-black/5 transition-shadow">
                    <span className="absolute top-0 left-0 h-1 w-full bg-brand-red" aria-hidden="true" />
                    <span className="disp absolute right-6 top-2 text-[5rem] leading-none text-brand-red/10 select-none" aria-hidden="true">“</span>
                    <div className="flex items-center gap-5">
                      <div className="w-28 h-36 sm:w-32 sm:h-40 shrink-0 rounded-t-full rounded-b-xl overflow-hidden bg-brand-red flex items-center justify-center shadow-lg">
                        {ld.photo ? <img src={cdn(ld.photo, 700)} alt={`${ld.name}, ${ld.role}`} className="w-full h-full object-cover object-top" /> : <span className="disp text-3xl font-medium text-white">{ld.initials}</span>}
                      </div>
                      <figcaption>
                        <b className="disp block text-xl font-medium leading-tight">{ld.name}</b>
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">{ld.role}</span>
                      </figcaption>
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-red mt-6">A message from the {String(ld.role || '').toLowerCase()}</p>
                    <blockquote className="disp mt-2 text-lg leading-snug font-normal">“{ld.message}”</blockquote>
                  </motion.figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 07 TEACHERS */}
        {teachers.length > 0 && t && (
          <section className="pb-16 lg:pb-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="07">Our teachers</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-medium max-w-xl leading-tight">Meet the teachers behind {site.fullName}</h2>
              <p className="mt-3 text-[15px] text-[#5B4A46] max-w-lg">The teams change by themselves. Hover over one to hold it.</p>

              <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className="mt-8 grid md:grid-cols-12 rounded-2xl overflow-hidden shadow-2xl shadow-black/10">
                <div role="tablist" aria-label="Teacher teams" aria-orientation="vertical" className="relative md:col-span-4 bg-brand-red text-white p-3 flex md:flex-col gap-2 overflow-x-auto">
                  <div className={dots} aria-hidden="true" />
                  {teachers.map((item, idx) => {
                    const Icon = teacherIcons[item.key] || GraduationCap;
                    const isActive = safeIdx === idx;
                    return (
                      <button key={`${item.tab}-${idx}`} role="tab" id={`tab-${idx}`} aria-selected={isActive} aria-controls="teacher-panel" onClick={() => setActiveIdx(idx)}
                        className={`relative shrink-0 flex items-center gap-3 rounded-xl px-4 py-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`}>
                        <Icon size={18} className="text-amber-300 shrink-0" />
                        <span className="disp text-lg font-medium whitespace-nowrap">{item.tab} teachers</span>
                        {isActive && !reduce && teachers.length > 1 && (
                          <span className="absolute left-4 right-4 bottom-1.5 h-[2px] rounded bg-white/25 overflow-hidden" aria-hidden="true">
                            <span key={safeIdx} onAnimationEnd={next} style={{ animation: 'mm-fill 4.5s linear forwards', animationPlayState: paused ? 'paused' : 'running' }} className="block h-full origin-left bg-amber-300" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div id="teacher-panel" role="tabpanel" aria-labelledby={`tab-${safeIdx}`} className="md:col-span-8 bg-white">
                  <div className="relative h-44 md:h-56 overflow-hidden bg-brand-red">
                    <div className={dots} aria-hidden="true" />
                    <AnimatePresence mode="wait">
                      {t.photo && (
                        <motion.img key={t.photo + safeIdx} src={cdn(t.photo, 1600)} alt={`${t.tab} teachers in action at ${site.fullName}`} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          initial={{ opacity: 0, scale: 1 }} animate={{ opacity: 1, scale: 1.07 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 0.6 }, scale: { duration: 6, ease: 'linear' } }}
                          className="absolute inset-0 w-full h-full object-cover" />
                      )}
                    </AnimatePresence>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" aria-hidden="true" />
                    <span className="absolute left-5 bottom-4 inline-flex items-center gap-2 rounded-full bg-amber-300 text-[#1C1210] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
                      <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-brand-red opacity-60 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-red" /></span>
                      {t.tab} teachers in action
                    </span>
                  </div>
                  <div className="p-6 sm:p-8 lg:p-10">
                    <AnimatePresence mode="wait">
                      <motion.div key={safeIdx} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4, ease }}>
                        <h3 className="disp flex items-center gap-3 text-2xl font-medium text-brand-red"><TIcon size={22} /> {t.tab} teachers</h3>
                        <dl className="mt-5 divide-y divide-black/10">
                          {[['What they do', t.what], ['How they do it', t.how], ['Why it matters', t.why]].filter(([, b]) => b).map(([h, b]) => (
                            <div key={h} className="py-4 grid sm:grid-cols-[8.5rem_1fr] gap-1 sm:gap-6">
                              <dt className="pt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">{h}</dt>
                              <dd className="text-[15px] text-[#5B4A46] leading-relaxed">{b}</dd>
                            </div>
                          ))}
                        </dl>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="relative bg-brand-red text-white overflow-hidden">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <motion.div {...inView()} className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div>
              <h2 className="disp text-3xl md:text-4xl font-medium leading-tight">{p.ctaTitle}</h2>
              <p className="mt-3 text-red-50 max-w-md">{p.ctaText}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/admissions" className="mm-sheen inline-flex items-center gap-2 bg-white text-brand-red px-6 py-3 rounded-full text-sm font-bold shadow-lg hover:bg-amber-50 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Start application <ArrowRight size={16} /></Link>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border border-white/40 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><Phone size={16} /> {site.phone}</a>
            </div>
          </motion.div>
        </section>

      </div>
    </MotionConfig>
  );
}