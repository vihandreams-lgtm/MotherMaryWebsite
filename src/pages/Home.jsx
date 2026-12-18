import { useEffect, useState } from 'react';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Heart, Award, ShieldCheck, MapPin, ArrowRight, Phone } from 'lucide-react';
import { useSiteInfo } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.mm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes mm-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.mm-track{animation:mm-marquee 28s linear infinite}
@media (prefers-reduced-motion:reduce){.mm-track{animation:none}}
`;

const pillarIcons = [ShieldCheck, BookOpen, Heart];
const highlightIcons = [Users, BookOpen, Award];

const ease = [0.22, 1, 0.36, 1];
const rise = (i = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay: 0.12 * i, ease },
});
const inView = (i = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, delay: 0.1 * i, ease },
});

function Rotator({ words }) {
  const list = words.length ? words : ['talent'];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % list.length), 2200); return () => clearInterval(t); }, [list.length]);
  const word = list[i % list.length];
  return (
    <AnimatePresence mode="wait">
      <motion.span key={word} initial={{ y: '70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-70%', opacity: 0 }} transition={{ duration: 0.4 }} className="inline-block italic text-amber-300">
        {word}
      </motion.span>
    </AnimatePresence>
  );
}

export default function Home() {
  const site = useSiteInfo();
  const p = usePage('home', pageDefaults.home);
  const { scrollY } = useScroll();
  const lift = useTransform(scrollY, [0, 600], [0, -70]);
  const sink = useTransform(scrollY, [0, 600], [0, 50]);
  const motto = Array.from({ length: 8 }, (_, i) => i);

  const words = String(p.words || '').split(',').map((w) => w.trim()).filter(Boolean);
  const highlights = String(p.heroHighlights || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const pillars = Array.isArray(p.pillars) ? p.pillars : [];
  const spaces = Array.isArray(p.spaces) ? p.spaces : [];

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <div className="mm bg-[#FAF6F1] text-[#1C1210] overflow-hidden">

        {/* HERO */}
        <section className="relative pt-36 lg:pt-40 pb-20 lg:pb-28 text-white bg-brand-red overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,255,255,0.18),transparent_55%)]" aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_1.2px,transparent_1.2px)] [background-size:26px_26px]" aria-hidden="true" />
          <div className="absolute -left-24 bottom-10 w-72 h-72 rounded-full bg-amber-300/20 blur-3xl" aria-hidden="true" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-14 items-center">
            <div className="lg:col-span-6">
              {p.badge && (
                <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full bg-amber-300 text-[#1C1210] px-4 py-2 text-sm font-bold">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-brand-red opacity-60 animate-ping" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-red" />
                  </span>
                  {p.badge}
                </motion.p>
              )}
              <motion.p {...rise(1)} className="disp mt-6 text-2xl sm:text-3xl font-semibold text-amber-300">{site.fullName}</motion.p>
              <motion.h1 {...rise(1)} className="disp mt-3 text-4xl sm:text-5xl xl:text-[3.5rem] font-semibold leading-[1.1]">
                Where every child’s
                <span className="block h-[1.2em] overflow-hidden leading-[1.2]"><Rotator words={words} /></span>
                is a treasure.
              </motion.h1>
              <motion.p {...rise(2)} className="mt-6 text-lg text-red-50/90 leading-relaxed max-w-lg">
                {p.heroText}
              </motion.p>
              <motion.div {...rise(3)} className="mt-9 flex flex-col sm:flex-row gap-4">
                <Link to="/admissions" className="inline-flex items-center justify-center gap-2 bg-white text-brand-red hover:bg-amber-100 px-8 py-4 rounded-full font-bold shadow-xl transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">
                  Apply for admission <ArrowRight size={18} />
                </Link>
                <Link to="/about" className="inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold border border-white/40 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">
                  Meet the school
                </Link>
              </motion.div>
              {highlights.length > 0 && (
                <motion.ul {...rise(4)} className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold text-red-50/90">
                  {highlights.map((t, idx) => {
                    const Icon = highlightIcons[idx % highlightIcons.length];
                    return <li key={t} className="flex items-center gap-2"><Icon className="w-5 h-5 text-amber-300" />{t}</li>;
                  })}
                </motion.ul>
              )}
            </div>

            <div className="lg:col-span-6 relative h-[500px] sm:h-[620px]">
              <div className="absolute right-2 top-2 w-[80%] h-[88%] rounded-t-[999px] rounded-b-3xl border-2 border-amber-300/70 translate-x-4 translate-y-4" aria-hidden="true" />
              <motion.div style={{ y: lift }} className="absolute right-2 top-2 w-[80%] h-[88%] rounded-t-[999px] rounded-b-3xl overflow-hidden shadow-2xl">
                <img src={cdn(p.heroMainPhoto, 1400)} alt={`${site.fullName} pupils`} className="w-full h-full object-cover" />
              </motion.div>
              <motion.div style={{ y: sink }} className="absolute left-0 bottom-6 w-[44%] aspect-square -rotate-6 bg-white p-2.5 pb-8 rounded-xl shadow-2xl">
                <img src={cdn(p.heroSmallPhoto, 800)} alt={`${site.fullName} learners`} className="w-full h-full object-cover rounded-md" />
              </motion.div>
              <div className="absolute right-0 bottom-4 w-36 h-36 rounded-full bg-white flex items-center justify-center shadow-xl">
                <svg viewBox="0 0 200 200" className="absolute inset-0 animate-[spin_18s_linear_infinite] motion-reduce:animate-none" aria-hidden="true">
                  <defs><path id="mm-circle" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
                  <text fontSize="17" fontWeight="700" letterSpacing="3" className="fill-brand-red"><textPath href="#mm-circle">{`${String(site.motto || '').toUpperCase()} ✦ `}</textPath></text>
                </svg>
                <Heart className="w-8 h-8 text-brand-red" fill="currentColor" />
              </div>
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }} className="absolute left-4 top-20 bg-white text-[#1C1210] rounded-2xl shadow-xl px-5 py-4 flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-brand-red text-white flex items-center justify-center"><Users className="w-5 h-5" /></span>
                <span className="text-sm leading-tight"><b className="block text-base">{p.heroBadgeTitle}</b>{p.heroBadgeSub}</span>
              </motion.div>
            </div>
          </div>
        </section>

        {/* MOTTO MARQUEE */}
        <div className="bg-amber-300 text-[#1C1210] py-5 overflow-hidden" aria-hidden="true">
          <div className="mm-track flex w-max whitespace-nowrap">
            {[...motto, ...motto].map((n, i) => (
              <span key={i} className="disp text-2xl sm:text-3xl italic px-6 flex items-center gap-12">
                {site.motto} <span className="text-brand-red not-italic">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* WELCOME */}
        <section className="py-24 lg:py-36">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-20">
            <motion.h2 {...inView()} className="disp lg:col-span-7 text-4xl md:text-6xl font-semibold leading-[1.08]">
              {p.welcomeTitle}
            </motion.h2>
            <motion.div {...inView(1)} className="lg:col-span-5 lg:pt-3 space-y-5 text-lg text-[#5B4A46] leading-relaxed">
              <p>{p.welcomeP1}</p>
              <p>{p.welcomeP2}</p>
              <Link to="/about" className="inline-flex items-center gap-2 font-semibold text-brand-red hover:gap-3 transition-all">Read our history <ArrowRight size={18} /></Link>
            </motion.div>
          </div>
        </section>

        {/* FULL-BLEED PARALLAX BAND */}
        <section className="relative h-[70vh] min-h-[420px] flex items-center justify-center bg-fixed bg-cover bg-center" style={{ backgroundImage: `url(${cdn(p.bandPhoto, 2070)})` }}>
          <div className="absolute inset-0 bg-brand-red/70" />
          <motion.p {...inView()} className="disp relative text-center text-white text-4xl md:text-6xl font-semibold leading-tight max-w-4xl px-6">
            {p.bandQuote}
          </motion.p>
        </section>

        {/* PILLARS */}
        {pillars.length > 0 && (
          <section className="relative py-24 lg:py-36 bg-brand-red text-white overflow-hidden">
            <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_1.2px,transparent_1.2px)] [background-size:26px_26px]" aria-hidden="true" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="disp text-4xl md:text-5xl font-semibold max-w-xl leading-tight">{p.pillarsHeading}</h2>
              <div className="mt-14 grid md:grid-cols-3 gap-6">
                {pillars.map(({ title, text }, i) => {
                  const Icon = pillarIcons[i % pillarIcons.length];
                  return (
                    <motion.article key={`${title}-${i}`} {...inView(i)} className="group rounded-3xl bg-white text-[#1C1210] p-9 hover:bg-amber-300 hover:-translate-y-2 transition-all duration-300 hover:shadow-2xl">
                      <span className="w-14 h-14 rounded-2xl bg-red-50 group-hover:bg-white/50 flex items-center justify-center transition-colors">
                        <Icon className="w-7 h-7 text-brand-red" />
                      </span>
                      <h3 className="disp mt-8 text-2xl font-semibold">{title}</h3>
                      <p className="mt-3 text-[#5B4A46] group-hover:text-[#1C1210] leading-relaxed">{text}</p>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* DIRECTOR */}
        <section className="bg-white text-[#1C1210] py-24 lg:py-36">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-5 gap-14 items-center">
            <motion.div {...inView()} className="md:col-span-2 relative max-w-xs mx-auto md:max-w-none w-full">
              <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-full rounded-b-3xl bg-brand-red" aria-hidden="true" />
              <img src={cdn(p.directorPhoto, 1000)} alt={`${site.directorName}, Director`} className="relative w-full aspect-[3/4] object-cover object-top rounded-t-full rounded-b-3xl" />
            </motion.div>
            <motion.figure {...inView(1)} className="md:col-span-3">
              <h2 className="disp text-3xl md:text-5xl font-semibold text-brand-red leading-tight mb-8">{p.directorHeading}</h2>
              <blockquote className="disp text-2xl md:text-3xl leading-snug font-normal">
                “{p.directorQuote}”
              </blockquote>
              <figcaption className="mt-8">
                <p className="disp text-xl font-semibold text-brand-red">{site.directorName}</p>
                <p className="text-[#5B4A46]">Director, {site.fullName}</p>
              </figcaption>
            </motion.figure>
          </div>
        </section>

        {/* FACILITIES */}
        <section className="py-24 lg:py-36 bg-[#FFF1F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="disp text-4xl md:text-5xl font-semibold max-w-xl leading-tight">{p.spacesHeading}</h2>
            <div className="mt-14 grid md:grid-cols-3 gap-6">
              {spaces.map((sp, i) => (
                <motion.article key={`${sp.title}-${i}`} {...inView(i)} className={`group relative h-[460px] rounded-3xl overflow-hidden ${i % 2 === 1 ? 'md:mt-12' : ''}`}>
                  <img src={cdn(sp.photo, 1200)} alt={sp.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 p-7 text-white">
                    <h3 className="disp text-3xl font-semibold">{sp.title}</h3>
                    <p className="mt-2 text-white/85 leading-relaxed">{sp.text}</p>
                  </div>
                </motion.article>
              ))}
              <motion.article {...inView(spaces.length)} className={`rounded-3xl bg-brand-red text-white p-8 h-[460px] flex flex-col justify-between ${spaces.length > 0 ? 'md:mt-24' : ''}`}>
                <MapPin className="w-10 h-10" />
                <div>
                  <h3 className="disp text-3xl font-semibold">Find us</h3>
                  <p className="mt-2 text-red-50 leading-relaxed">{site.address}.</p>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 bg-white text-brand-red px-6 py-3 rounded-full font-semibold hover:bg-red-50 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50">
                    Get directions <ArrowRight size={18} />
                  </a>
                </div>
              </motion.article>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative bg-brand-red text-white px-4 py-24 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_1.2px,transparent_1.2px)] [background-size:26px_26px]" aria-hidden="true" />
          <motion.div {...inView()} className="relative max-w-4xl mx-auto text-center">
            <h2 className="disp text-4xl md:text-6xl font-semibold leading-tight max-w-3xl mx-auto">{p.ctaTitle}</h2>
            <p className="mt-5 text-lg text-red-50">{p.ctaText}</p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/admissions" className="bg-white text-brand-red hover:bg-amber-100 px-8 py-4 rounded-full font-bold shadow-xl transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">Start application</Link>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold border border-white/40 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                <Phone size={18} /> {site.phone}
              </a>
            </div>
          </motion.div>
        </section>

        {/* WHATSAPP */}
        <a href={`https://wa.me/${site.waNumber}`} target="_blank" rel="noreferrer" aria-label="Chat with the school on WhatsApp" className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#1EBE5D] text-white p-4 rounded-full shadow-2xl transition-transform hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300">
          <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>

      </div>
    </MotionConfig>
  );
}