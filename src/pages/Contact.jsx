import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useScroll, useSpring, useReducedMotion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { Phone, MessageCircle, Mail, MapPin, Inbox, Clock, Copy, Check, Plus, ArrowRight, ChevronRight, Send, RotateCcw, Navigation, User } from 'lucide-react';
import { useSiteInfo, daysLabel } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { Eyebrow, Reveal, Tilt, Wave, usePageMeta } from '../components/ui';

const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.08 * (i % 6), ease } });
const dots = 'absolute inset-0 opacity-[0.1] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]';
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.6'/></svg>")`;
const inputCls = 'w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[15px] outline-none transition focus:border-brand-red focus:ring-4 focus:ring-red-100';
const secNum = { reach: '01', message: '02', find: '03', faq: '04' };
const css = `
.mm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes mm-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.mm-in{animation:mm-in .45s cubic-bezier(.22,1,.36,1) both}
@keyframes mm-ring{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.9);opacity:0}}
.mm-ring{animation:mm-ring 2.2s ease-out infinite}
.mm-stroke{-webkit-text-stroke:1.5px rgba(255,255,255,.22);color:transparent}
.mm-sheen{position:relative;overflow:hidden}
.mm-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(251,191,36,.5) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.mm-sheen:hover::after{transform:translateX(120%)}
@media (prefers-reduced-motion:reduce){.mm-in,.mm-ring{animation:none}}
html{scroll-behavior:smooth}
`;

/* ---------- live "open now" in Kampala time ---------- */
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const toMins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const fmt12 = (t) => { const h = +t.slice(0, 2); return `${h % 12 || 12}:${t.slice(3)} ${h < 12 ? 'am' : 'pm'}`; };
function kampalaNow() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t).value;
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), mins: +g('hour') * 60 + +g('minute') };
}
function statusOf({ day, mins }, schedule) {
  const o = toMins(schedule.open), c = toMins(schedule.close);
  if (schedule.days.includes(day) && mins >= o && mins < c) return { open: true, text: `Open now, until ${fmt12(schedule.close)}` };
  if (schedule.days.includes(day) && mins < o) return { open: false, text: `Closed now, opens today at ${fmt12(schedule.open)}` };
  for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (schedule.days.includes(d)) return { open: false, text: `Closed now, opens ${dayNames[d]} at ${fmt12(schedule.open)}` }; }
  return { open: false, text: 'Closed now' };
}
// Saves each message to Firebase (collection "messages") so the admin panel shows an inbox.
async function saveMessage(data) {
  try {
    const [mod, fs] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
    if (mod.db) await fs.addDoc(fs.collection(mod.db, 'messages'), { ...data, createdAt: fs.serverTimestamp(), read: false });
  } catch (err) { console.info('[contact] message not saved to Firebase:', err.message); }
}

/* ---------- building blocks ---------- */
function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-semibold text-brand-red">{error}</span>}
    </label>
  );
}
function Faq({ i, q, a, open, onToggle }) {
  return (
    <div className="border-b border-black/10">
      <h3>
        <button id={`faq-${i}`} aria-expanded={open} aria-controls={`faq-panel-${i}`} onClick={onToggle} className="group flex w-full items-center justify-between gap-4 py-5 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 rounded-lg">
          <span className="disp text-lg font-medium transition-colors group-hover:text-brand-red md:text-xl">{q}</span>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${open ? 'rotate-45 border-brand-red bg-brand-red text-white' : 'border-black/20 bg-white'}`}><Plus size={18} /></span>
        </button>
      </h3>
      <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-${i}`} className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden"><p className="max-w-2xl pb-5 pr-12 text-[15px] leading-relaxed text-[#5B4A46]">{a}</p></div>
      </div>
    </div>
  );
}

export default function Contact() {
  const site = useSiteInfo();
  const p = usePage('contact', pageDefaults.contact);
  usePageMeta(`Contact Us | ${site.fullName}`, `Call, WhatsApp, email or visit ${site.fullName} in ${site.address}. ${site.poBox}.`);

  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber, EMAIL = site.email;
  const ADDRESS = site.address, POBOX = site.poBox, MAP_QUERY = site.mapQuery;
  const schedule = site.hours;

  const parsedTopics = String(p.topics || '').split(',').map((s) => s.trim()).filter(Boolean);
  const topics = parsedTopics.length ? parsedTopics : ['General question'];
  const faqs = (Array.isArray(p.faqs) ? p.faqs : []).filter((x) => x && x.q && x.a);
  const navChips = [
    ['reach', 'Reach us'],
    ['message', 'Send a message'],
    ['find', 'Find us'],
    faqs.length ? ['faq', 'Quick answers'] : null,
  ].filter(Boolean);

  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(255,255,255,0.16), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  const [now, setNow] = useState(kampalaNow());
  useEffect(() => { const t = setInterval(() => setNow(kampalaNow()), 30000); return () => clearInterval(t); }, []);
  const st = statusOf(now, schedule);

  const [spy, setSpy] = useState('reach');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSpy(e.target.id)), { rootMargin: '-35% 0px -60% 0px' });
    navChips.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [faqs.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  useEffect(() => {
    const el = document.getElementById(`chip-${spy}`); const box = el?.parentElement;
    if (!el || !box) return;
    const r = el.getBoundingClientRect(), c = box.getBoundingClientRect();
    box.scrollBy({ left: r.left - c.left - (c.width - r.width) / 2, behavior: 'smooth' });
  }, [spy]);

  // copy to clipboard with a small confirmation
  const [toast, setToast] = useState('');
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); }, [toast]);
  const copy = async (text, label) => { try { await navigator.clipboard.writeText(text); setToast(`${label} copied`); } catch { setToast('Press and hold to copy'); } };

  // message form
  const [f, setF] = useState({ name: '', phone: '', email: '', topic: topics[0], message: '' });
  const [errs, setErrs] = useState({});
  const [sent, setSent] = useState(false);
  const activeTopic = topics.includes(f.topic) ? f.topic : topics[0];
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const text = `Hello ${site.fullName},\n\nTopic: ${activeTopic}\nName: ${f.name}\nPhone: ${f.phone || '-'}\nEmail: ${f.email || '-'}\n\n${f.message}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const mailLink = `mailto:${EMAIL}?subject=${encodeURIComponent(`${activeTopic}: message from ${f.name}`)}&body=${encodeURIComponent(text)}`;
  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Please tell us your name';
    if (f.phone.replace(/\D/g, '').length < 9 && !/.+@.+\..+/.test(f.email)) e.phone = 'Please add a phone number or an email so we can reply';
    if (f.message.trim().length < 5) e.message = 'Please write your message';
    setErrs(e); return !Object.keys(e).length;
  };
  const onSend = (ev) => { if (!validate()) { ev.preventDefault(); return; } saveMessage({ name: f.name, phone: f.phone, email: f.email, topic: activeTopic, message: f.message }); setSent(true); };
  const reset = () => { setF({ name: '', phone: '', email: '', topic: topics[0], message: '' }); setErrs({}); setSent(false); };

  const [open, setOpen] = useState(0);

  const tiles = [
    { id: 'call', icon: Phone, label: 'Call us', value: PHONE_LABEL, action: 'Call now', href: `tel:${PHONE}`, copy: [PHONE_LABEL, 'Phone number'], style: 'bg-gradient-to-br from-brand-red to-[#B3151B]', sub: `Director ${site.directorName}` },
    { id: 'wa', icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', action: 'Open WhatsApp', href: `https://wa.me/${WHATSAPP}`, ext: true, style: 'bg-gradient-to-br from-[#1FAF5B] to-[#0E7C3F]', sub: 'Quick questions, quick replies' },
    { id: 'mail', icon: Mail, label: 'Email', small: true, value: <><span className="block">{site.email.split('@')[0]}</span><span className="block">@{site.email.split('@').slice(1).join('@')}</span></>, action: 'Write an email', href: `mailto:${EMAIL}`, copy: [EMAIL, 'Email address'], style: 'bg-gradient-to-br from-[#2F6FED] to-[#1E3FA8]', sub: 'For longer messages' },
    { id: 'visit', icon: MapPin, label: 'Visit', value: site.address.split(',')[0], action: 'Get directions', href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`, ext: true, copy: [ADDRESS, 'Address'], style: 'bg-gradient-to-br from-[#F2762E] to-[#C2410C]', sub: site.address.split(',').slice(1).join(',').trim() },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <style>{css}</style>
      <motion.div style={{ scaleX: bar }} className="fixed top-0 inset-x-0 h-[3px] origin-left bg-amber-300 z-[60]" aria-hidden="true" />
      <div className="mm bg-[#FAF6F1] text-[#1C1210] overflow-hidden">

        {/* HERO */}
        <section onMouseMove={onMove} className="relative overflow-hidden bg-brand-red pb-20 pt-32 text-white lg:pb-24 lg:pt-36">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <motion.div style={{ background: spot }} className="pointer-events-none absolute inset-0" aria-hidden="true" />
          <p className="disp mm-stroke pointer-events-none absolute -bottom-4 -left-2 select-none whitespace-nowrap text-[28vw] font-bold leading-[0.8] lg:text-[16rem]" aria-hidden="true">Hello</p>
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-semibold tracking-wide text-red-50">
                <Link to="/" className="transition-colors hover:text-amber-300">Home</Link><ChevronRight size={13} /><span className="text-amber-300">Contact</span>
              </nav>
              <h1 className="disp mt-6 text-4xl font-medium leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
                <Reveal>Get in touch with</Reveal>
                <Reveal delay={0.1}><span className="italic text-amber-300">{site.schoolName}</span></Reveal>
                {site.schoolType && <Reveal delay={0.2}>{site.schoolType}</Reveal>}
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }} className="mt-6 max-w-lg text-base leading-relaxed text-red-50/90 lg:text-lg">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.65, ease }} className="mt-8 flex flex-wrap gap-3">
                <a href={`tel:${PHONE}`} className="mm-sheen inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-red shadow-lg transition-colors hover:bg-amber-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><Phone size={16} /> Call {PHONE_LABEL}</a>
                <button onClick={() => go('message')} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Send a message <ArrowRight size={16} /></button>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="lg:col-span-5 rounded-2xl border border-white/25 bg-white/10 p-6 backdrop-blur-md">
              <p className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1C1210]">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-red opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-red" /></span>
                School office
              </p>
              <p className="disp mt-4 text-2xl font-medium leading-snug">{st.open ? 'We are open right now.' : 'We are closed right now.'}</p>
              <p className="mt-1 text-sm text-red-50">{st.text}</p>
              <div className="mt-5 flex items-start gap-3 border-t border-white/20 pt-4 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span><b className="block text-[11px] font-semibold uppercase tracking-widest text-red-100">Office hours</b>{daysLabel(schedule.days)}, {fmt12(schedule.open)} to {fmt12(schedule.close)}</span>
              </div>
            </motion.div>
          </div>
        </section>
        <div className="bg-[#FBE3DE] leading-none"><Wave flip /></div>

        {/* STICKY GUIDE */}
        <div className="sticky top-[var(--nav-h,84px)] z-40 border-b border-black/10 bg-[#FAF6F1]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden">
            <div className="mr-2 flex shrink-0 items-baseline gap-1 border-r border-black/10 pr-4" aria-hidden="true">
              <span key={spy} className="mm-in disp text-2xl font-semibold tabular-nums text-brand-red">{secNum[spy]}</span>
              <span className="text-xs font-semibold tabular-nums text-[#5B4A46]">/ {String(navChips.length).padStart(2, '0')}</span>
            </div>
            {navChips.map(([id, label]) => (
              <button key={id} id={`chip-${id}`} onClick={() => go(id)} aria-current={spy === id ? 'true' : undefined} className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${spy === id ? 'text-white' : 'hover:text-brand-red'}`}>
                {spy === id && <motion.span layoutId="cspy" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-red" />}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 01 REACH US */}
        <section id="reach" className="scroll-mt-36 bg-[#FBE3DE] pb-16 pt-12 lg:pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Eyebrow n="01" on={spy === 'reach'}>Reach us</Eyebrow>
            <h2 className="disp mt-4 max-w-xl text-3xl font-medium leading-tight md:text-4xl">Choose the way that suits you</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {tiles.map((t, i) => {
                const Icon = t.icon;
                return (
                  <motion.div key={t.id} {...inView(i)}>
                    <Tilt className="h-full">
                      <div className={`group relative flex h-full min-h-[230px] flex-col overflow-hidden rounded-2xl p-6 text-white shadow-xl shadow-black/15 ${t.style}`}>
                        <a href={t.href} {...(t.ext ? { target: '_blank', rel: 'noreferrer' } : {})} aria-label={`${t.label}: ${t.action}`} className="absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-red-300" />
                        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                          {t.id === 'call' && <span className="mm-ring absolute inset-0 rounded-full border-2 border-white/70" />}
                          <Icon size={22} className="transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                        </span>
                        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] opacity-70">{t.label}</p>
                        <p className={`disp mt-1 font-medium leading-snug ${t.small ? 'text-lg' : 'text-xl'}`}>{t.value}</p>
                        <p className="mt-1 text-sm opacity-75">{t.sub}</p>
                        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold transition-all group-hover:gap-3">{t.action} <ArrowRight size={16} /></span>
                        {t.copy && <button type="button" onClick={() => copy(...t.copy)} aria-label={`Copy ${t.copy[1].toLowerCase()}`} title="Copy" className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"><Copy size={15} /></button>}
                      </div>
                    </Tilt>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
        <div className="bg-[#FBE3DE] leading-none"><Wave /></div>

        {/* 02 MESSAGE */}
        <section id="message" className="relative scroll-mt-36 overflow-hidden bg-brand-red pb-16 pt-6 text-white lg:pb-24">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <div className="lg:col-span-5">
              <Eyebrow n="02" light on={spy === 'message'}>Send a message</Eyebrow>
              <h2 className="disp mt-4 text-3xl font-medium leading-tight md:text-4xl">Tell us how we can help</h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-red-50">Pick a topic, write your message and send it. It opens in WhatsApp or email, ready for our team to answer.</p>
              <div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="disp text-lg font-medium">Office hours</h3>
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold ${st.open ? 'bg-green-100 text-green-800' : 'bg-white/20 text-white'}`}><span className={`h-2 w-2 rounded-full ${st.open ? 'animate-pulse bg-green-600' : 'bg-amber-300'}`} />{st.open ? 'Open now' : 'Closed now'}</span>
                </div>
                <ul className="mt-3 divide-y divide-white/15 text-sm">
                  {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                    const on = schedule.days.includes(d), today = now.day === d;
                    return (
                      <li key={d} className={`flex items-center justify-between rounded-lg px-2 py-2 ${today ? 'bg-white font-semibold text-brand-red' : ''}`}>
                        <span>{dayNames[d]}{today && <span className="ml-2 rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Today</span>}</span>
                        <span className={on || today ? '' : 'text-red-100/80'}>{on ? `${fmt12(schedule.open)} to ${fmt12(schedule.close)}` : 'Closed'}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <motion.div {...inView(1)} className="lg:col-span-7 rounded-2xl bg-white p-6 text-[#1C1210] shadow-2xl shadow-black/25 sm:p-8">
              {sent ? (
                <div className="mm-in py-8 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-red text-white"><Check size={30} strokeWidth={3} /></span>
                  <h3 className="disp mt-5 text-2xl font-medium">Thank you, {f.name.split(' ')[0]}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-[15px] text-[#5B4A46]">Your message is ready to send. If WhatsApp or your email did not open, use the buttons again, or call us on {PHONE_LABEL}.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-darkRed"><MessageCircle size={16} /> Send again on WhatsApp</a>
                    <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-black/5"><RotateCcw size={15} /> New message</button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="disp text-xl font-medium">What is it about?</h3>
                  <div role="radiogroup" aria-label="Topic" className="mt-3 flex flex-wrap gap-2">
                    {topics.map((t) => (
                      <button key={t} role="radio" aria-checked={activeTopic === t} onClick={() => setF((s) => ({ ...s, topic: t }))} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 ${activeTopic === t ? 'border-brand-red bg-brand-red text-white shadow-lg shadow-red-900/20' : 'border-black/15 bg-white hover:border-brand-red hover:text-brand-red'}`}>{t}</button>
                    ))}
                  </div>
                  <div className="mt-6 space-y-4">
                    <Field label="Your name" error={errs.name}><input className={inputCls} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Phone number" error={errs.phone}><input className={inputCls} type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                      <Field label="Email (optional)"><input className={inputCls} type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
                    </div>
                    <Field label="Your message" error={errs.message}><textarea rows={4} className={inputCls} value={f.message} onChange={set('message')} /></Field>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                    <a href={mailLink} onClick={onSend} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-3 text-sm font-semibold transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300"><Mail size={16} /> Send by email</a>
                    <a href={waLink} target="_blank" rel="noreferrer" onClick={onSend} className="mm-sheen inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-brand-darkRed focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300"><Send size={16} /> Send on WhatsApp</a>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>
        <div className="bg-[#FBEBCB] leading-none"><Wave flip /></div>

        {/* 03 FIND US */}
        <section id="find" className="scroll-mt-36 bg-[#FBEBCB] pb-16 pt-4 lg:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            <motion.div {...inView()} className="lg:col-span-5">
              <Eyebrow n="03" on={spy === 'find'}>Find us</Eyebrow>
              <h2 className="disp mt-4 text-3xl font-medium leading-tight md:text-4xl">Visit {site.fullName}</h2>
              <ul className="mt-6 space-y-4 text-[15px]">
                <li className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-red shadow-sm"><MapPin size={18} /></span><span><b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Address</b>{ADDRESS}</span></li>
                {POBOX && <li className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-red shadow-sm"><Inbox size={18} /></span><span><b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Postal address</b>{POBOX}</span></li>}
                <li className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-brand-red shadow-sm"><User size={18} /></span><span><b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Director</b>{site.directorName}, {PHONE_LABEL}</span></li>
              </ul>
              {p.landmarks && (
                <p className="mt-5 rounded-xl border border-brand-red/15 bg-white/80 px-4 py-3 text-sm text-[#5B4A46]">
                  <b className="font-semibold text-brand-red">Directions tip:</b> {p.landmarks}
                </p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`} target="_blank" rel="noreferrer" className="mm-sheen inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-brand-darkRed focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300"><Navigation size={16} /> Get directions</a>
                <button onClick={() => copy(ADDRESS, 'Address')} className="inline-flex items-center gap-2 rounded-full border border-black/20 bg-white px-5 py-3 text-sm font-semibold transition-colors hover:border-brand-red hover:text-brand-red focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300"><Copy size={15} /> Copy address</button>
              </div>
            </motion.div>
            <motion.div {...inView(1)} className="relative lg:col-span-7">
              <div className="absolute -bottom-3 -right-3 h-3/4 w-3/4 rounded-3xl bg-brand-red" aria-hidden="true" />
              <div className="relative h-[340px] overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/15 sm:h-[420px]">
                <iframe title={`Map showing ${site.fullName}`} src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 04 QUICK ANSWERS */}
        {faqs.length > 0 && (
          <section id="faq" className="scroll-mt-36 bg-[#FBE3DE] py-16 lg:py-24">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
              <div className="lg:col-span-4">
                <Eyebrow n="04" on={spy === 'faq'}>Quick answers</Eyebrow>
                <h2 className="disp mt-4 text-3xl font-medium leading-tight md:text-4xl">Questions parents often ask</h2>
                <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-[#5B4A46]">Cannot find your answer? Call or WhatsApp us and we will help.</p>
              </div>
              <motion.div {...inView()} className="lg:col-span-8 border-t border-black/10">
                {faqs.map((x, i) => <Faq key={`${x.q}-${i}`} i={i} q={x.q} a={x.a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
              </motion.div>
            </div>
          </section>
        )}
        <div className="bg-[#FBE3DE] leading-none"><Wave /></div>

        {/* CLOSING */}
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
            </div>
          </motion.div>
        </section>
      </div>

      {/* COPY CONFIRMATION */}
      {toast && <div key={toast} role="status" className="mm-in fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-[#1C1210] px-5 py-3 text-sm font-semibold text-white shadow-2xl"><span className="mr-2 text-amber-300">✓</span>{toast}</div>}
    </MotionConfig>
  );
}