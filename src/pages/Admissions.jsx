import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useScroll, useTransform, useSpring, useReducedMotion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { Phone, MessageCircle, Mail, Check, ArrowRight, ChevronRight, Clock, FileText, Send, RotateCcw, ClipboardList } from 'lucide-react';
import { useSiteInfo, daysLabel } from '../lib/site';
import { usePage } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { Eyebrow, Reveal, usePageMeta } from '../components/ui';

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ease = [0.22, 1, 0.36, 1];
const inView = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.8, delay: 0.1 * i, ease } });
const dots = 'absolute inset-0 opacity-[0.1] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]';
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.6'/></svg>")`;
const inputCls = 'w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[15px] outline-none transition focus:border-brand-red focus:ring-4 focus:ring-red-100';

const css = `
.mm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
.mm-sheen{position:relative;overflow:hidden}
.mm-sheen::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(251,191,36,.5) 50%,transparent 70%);transform:translateX(-120%);transition:transform .8s}
.mm-sheen:hover::after{transform:translateX(120%)}
html{scroll-behavior:smooth}
@keyframes mm-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.mm-in{animation:mm-in .45s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.mm-in{animation:none}}
`;

/* ---------- live "open now" in Kampala time ---------- */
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

const parseLines = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean);
const parseCsv = (t) => String(t || '').split(',').map((s) => s.trim()).filter(Boolean);
const normFees = (arr) => (Array.isArray(arr) ? arr : [])
  .filter((r) => r && String(r.label || '').trim())
  .map((r) => {
    const raw = r.amount === '' || r.amount === null || r.amount === undefined ? null : Number(String(r.amount).replace(/,/g, ''));
    return { label: String(r.label).trim(), amount: raw !== null && !isNaN(raw) && raw > 0 ? raw : null };
  });

/* ---------- small building blocks ---------- */
function Seg({ options, value, onChange, id, dark }) {
  return (
    <div role="tablist" className={`inline-flex rounded-full p-1 ${dark ? 'bg-white/15' : 'bg-black/[0.06]'}`}>
      {options.map(([key, label]) => (
        <button key={key} role="tab" aria-selected={value === key} onClick={() => onChange(key)} className="relative rounded-full px-5 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
          {value === key && <motion.span layoutId={id} transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className={`absolute inset-0 rounded-full ${dark ? 'bg-white' : 'bg-brand-red'}`} />}
          <span className={`relative z-10 transition-colors ${value === key ? (dark ? 'text-brand-red' : 'text-white') : dark ? 'text-white' : 'text-[#1C1210]'}`}>{label}</span>
        </button>
      ))}
    </div>
  );
}
function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-semibold text-brand-red">{error}</span>}
    </label>
  );
}
function Step({ i, n, progress, title, text }) {
  const a = (i / n) * 0.85;
  const bg = useTransform(progress, [a, a + 0.07], ['#FFFFFF', '#DC1F26']);
  const fg = useTransform(progress, [a, a + 0.07], ['#1C1210', '#FFFFFF']);
  const bd = useTransform(progress, [a, a + 0.07], ['#D9D2CB', '#DC1F26']);
  return (
    <li className="relative flex md:flex-col items-start md:items-center gap-5 md:gap-4 md:text-center">
      <motion.span style={{ background: bg, color: fg, borderColor: bd }} className="disp relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 text-lg font-semibold shadow-sm">{i + 1}</motion.span>
      <div>
        <h3 className="disp text-xl font-medium">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5B4A46] md:px-2">{text}</p>
      </div>
    </li>
  );
}
function StepsSection({ steps, schoolName }) {
  const stepsRef = useRef(null);
  const { scrollYProgress: sp } = useScroll({ target: stepsRef, offset: ['start 0.75', 'end 0.55'] });
  return (
    <section id="steps" className="scroll-mt-36 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Eyebrow n="01">How to apply</Eyebrow>
        <h2 className="disp mt-4 text-3xl md:text-4xl font-medium max-w-xl leading-tight">Simple steps to join {schoolName}</h2>
        <div ref={stepsRef} className="relative mt-12">
          <div className="absolute left-6 top-6 bottom-6 w-px bg-black/15 md:hidden" aria-hidden="true"><motion.div style={{ scaleY: sp }} className="h-full w-full origin-top bg-brand-red" /></div>
          <div style={{ left: `${50 / steps.length}%`, right: `${50 / steps.length}%` }} className="absolute top-6 hidden h-px bg-black/15 md:block" aria-hidden="true"><motion.div style={{ scaleX: sp }} className="h-full w-full origin-left bg-brand-red" /></div>
          <ol style={{ '--n': steps.length }} className="relative grid gap-8 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))] md:gap-4">
            {steps.map((s, i) => <Step key={`${s.title}-${i}`} i={i} n={steps.length} progress={sp} title={s.title} text={s.text} />)}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function Admissions() {
  const site = useSiteInfo();
  const p = usePage('admissions', pageDefaults.admissions);
  usePageMeta(`Admissions | ${site.fullName}`, `How to apply, what to bring, fees and an online application form at ${site.fullName}.`);

  const PHONE = site.phoneTel, PHONE_LABEL = site.phone, WHATSAPP = site.waNumber, EMAIL = site.email;
  const schedule = site.hours;

  const steps = Array.isArray(p.steps) ? p.steps.filter((s) => s && s.title) : [];
  const reqTabs = [
    { key: 'nursery', title: p.nurseryTitle || 'Nursery', items: parseLines(p.nurseryRequirements) },
    { key: 'primary', title: p.primaryTitle || 'Primary', items: parseLines(p.primaryRequirements) },
  ].filter((t) => t.items.length > 0);
  const feeGroups = {
    day: normFees(p.dayFees),
    boarding: normFees(p.boardingFees),
  };
  const feeTabs = [
    feeGroups.day.length ? ['day', 'Day'] : null,
    feeGroups.boarding.length ? ['boarding', 'Boarding'] : null,
  ].filter(Boolean);

  const nurseryClasses = parseCsv(p.nurseryClasses);
  const primaryClasses = parseCsv(p.primaryClasses);
  const levels = [
    nurseryClasses.length ? [p.nurseryTitle || 'Nursery', nurseryClasses] : null,
    primaryClasses.length ? [p.primaryTitle || 'Primary', primaryClasses] : null,
  ].filter(Boolean);

  const navItems = [
    steps.length ? ['steps', 'How to apply'] : null,
    reqTabs.length ? ['requirements', 'What to bring'] : null,
    feeTabs.length ? ['fees', 'Fees'] : null,
    ['contact', 'Contact and hours'],
    ['apply', 'Apply online'],
  ].filter(Boolean);

  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const y1 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -90]);

  const mx = useMotionValue(380), my = useMotionValue(220);
  const spot = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(255,255,255,0.16), transparent 65%)`;
  const onMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); };

  // live open/closed status
  const [now, setNow] = useState(kampalaNow());
  useEffect(() => { const t = setInterval(() => setNow(kampalaNow()), 30000); return () => clearInterval(t); }, []);
  const st = statusOf(now, schedule);

  // sticky guide: highlights the section you are reading
  const [spy, setSpy] = useState('steps');
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSpy(e.target.id)), { rootMargin: '-35% 0px -60% 0px' });
    navItems.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [steps.length, reqTabs.length, feeTabs.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  const [reqTab, setReqTab] = useState('nursery');
  const activeReq = reqTabs.find((t) => t.key === reqTab) || reqTabs[0];

  const [feeTab, setFeeTab] = useState('day');
  const activeFeeKey = feeGroups[feeTab]?.length ? feeTab : (feeTabs[0]?.[0] || 'day');
  const activeFees = feeGroups[activeFeeKey] || [];

  // application form
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [errs, setErrs] = useState({});
  const [f, setF] = useState({ parent: '', phone: '', email: '', child: '', dob: '', level: '', section: 'Day', prev: '', note: '' });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const validate = (s) => {
    const e = {};
    if (s === 0) { if (!f.parent.trim()) e.parent = 'Please enter your name'; if (f.phone.replace(/\D/g, '').length < 9) e.phone = 'Please enter a valid phone number'; }
    if (s === 1) { if (!f.child.trim()) e.child = 'Please enter the child’s name'; if (!f.level) e.level = 'Please choose a class'; }
    setErrs(e); return !Object.keys(e).length;
  };
  const nextStep = () => validate(step) && setStep((s) => s + 1);
  const message = `Hello ${site.fullName}, I would like to apply for admission.\n\nParent or guardian: ${f.parent}\nPhone: ${f.phone}\nEmail: ${f.email || '-'}\n\nChild: ${f.child}\nDate of birth: ${f.dob || '-'}\nClass applying for: ${f.level}\nSection: ${f.section}\nPrevious school: ${f.prev || '-'}\nMessage: ${f.note || '-'}`;
  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  const mailLink = `mailto:${EMAIL}?subject=${encodeURIComponent('Admission application: ' + f.child)}&body=${encodeURIComponent(message)}`;
  const markSent = () => setSent(true);
  const formRef = useRef(null);
  const firstRun = useRef(true);
  useEffect(() => { if (firstRun.current) { firstRun.current = false; return; } formRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); }, [step]);
  const reset = () => { setF({ parent: '', phone: '', email: '', child: '', dob: '', level: '', section: 'Day', prev: '', note: '' }); setStep(0); setSent(false); };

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
          <motion.div style={{ y: y1 }} className="absolute right-[10%] top-24 w-16 h-16 rounded-full border border-amber-300/60" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <div className="lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-semibold tracking-wide text-red-50">
                <Link to="/" className="hover:text-amber-300 transition-colors">Home</Link><ChevronRight size={13} /><span className="text-amber-300">Admissions</span>
              </nav>
              <h1 className="disp mt-6 text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.05]">
                <Reveal>Admissions at</Reveal>
                <Reveal delay={0.1}><span className="text-amber-300 italic">{site.schoolName}</span></Reveal>
                {site.schoolType && <Reveal delay={0.2}>{site.schoolType}</Reveal>}
              </h1>
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }} className="mt-6 text-base lg:text-lg text-red-50/90 leading-relaxed max-w-lg">
                {p.heroText}
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.65, ease }} className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => go('apply')} className="mm-sheen inline-flex items-center gap-2 bg-white text-brand-red px-6 py-3 rounded-full text-sm font-bold shadow-lg hover:bg-amber-50 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300">Apply online <ArrowRight size={16} /></button>
                <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border border-white/40 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><Phone size={16} /> Call {PHONE_LABEL}</a>
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border border-white/40 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"><MessageCircle size={16} /> WhatsApp</a>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease }} className="lg:col-span-5 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-md p-6">
              <p className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1C1210]">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-brand-red opacity-60 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand-red" /></span>
                Registration is open
              </p>
              <p className="disp mt-4 text-2xl font-medium leading-snug">{st.open ? 'We are open right now.' : 'We are closed right now.'}</p>
              <p className="mt-1 text-sm text-red-50">{st.text}</p>
              <div className="mt-5 flex items-start gap-3 border-t border-white/20 pt-4 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span><b className="block text-[11px] font-semibold uppercase tracking-widest text-red-100">Registration hours</b>{daysLabel(schedule.days)}, {fmt12(schedule.open)} to {fmt12(schedule.close)}</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* STICKY GUIDE */}
        <div className="sticky top-[var(--nav-h,84px)] z-40 border-b border-black/10 bg-[#FAF6F1]/90 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2.5">
            {navItems.map(([id, label]) => (
              <button key={id} onClick={() => go(id)} aria-current={spy === id ? 'true' : undefined} className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red ${spy === id ? 'text-white' : 'text-[#1C1210] hover:text-brand-red'}`}>
                {spy === id && <motion.span layoutId="spy" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} className="absolute inset-0 rounded-full bg-brand-red" />}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 01 STEPS */}
        {steps.length > 0 && <StepsSection steps={steps} schoolName={site.fullName} />}

        {/* 02 REQUIREMENTS */}
        {activeReq && (
          <section id="requirements" className="scroll-mt-36 bg-white py-16 lg:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-16">
              <div className="lg:col-span-5">
                <Eyebrow n="02">What to bring</Eyebrow>
                <h2 className="disp mt-4 text-3xl md:text-4xl font-medium leading-tight">Application requirements</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#5B4A46] max-w-sm">Choose your child’s level to see the documents we need. Bring copies, and keep the originals safe for when we ask to see them.</p>
                {reqTabs.length > 1 && (
                  <div className="mt-6"><Seg id="req" value={activeReq.key} onChange={setReqTab} options={reqTabs.map((t) => [t.key, t.title])} /></div>
                )}
              </div>
              <div className="lg:col-span-7">
                <ul key={activeReq.key} className="divide-y divide-black/10 border-y border-black/10 min-h-[340px]">
                  {activeReq.items.map((r, i) => (
                    <li key={r} style={{ animationDelay: `${i * 60}ms` }} className="mm-in flex items-center gap-4 py-4">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-red text-white"><Check size={15} strokeWidth={3} /></span>
                      <span className="text-[15px] md:text-base">{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* 03 FEES */}
        {feeTabs.length > 0 && (
          <section id="fees" className="scroll-mt-36 relative bg-brand-red text-white py-16 lg:py-24 overflow-hidden">
            <div className={dots} aria-hidden="true" />
            <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Eyebrow n="03" light>Fees structure</Eyebrow>
              <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <h2 className="disp text-3xl md:text-4xl font-medium max-w-xl leading-tight">What it costs to study at {site.fullName}</h2>
                {feeTabs.length > 1 && <Seg id="fee" dark value={activeFeeKey} onChange={setFeeTab} options={feeTabs} />}
              </div>
              <div className="mt-10 overflow-hidden rounded-2xl bg-white text-[#1C1210] shadow-2xl shadow-black/20">
                <ul key={activeFeeKey} className="mm-in divide-y divide-black/10">
                  {activeFees.map((r, i) => (
                    <li key={`${r.label}-${i}`} className="group flex flex-col gap-2 px-6 py-5 transition-colors hover:bg-red-50 sm:flex-row sm:items-center sm:justify-between md:px-8">
                      <span className="disp text-lg font-medium md:text-xl">{r.label}</span>
                      {r.amount == null
                        ? <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello, please share the ' + activeFeeKey + ' fees for ' + r.label)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-red hover:gap-3 transition-all">Ask admissions <ArrowRight size={15} /></a>
                        : <span className="disp text-xl font-semibold text-brand-red">UGX {r.amount.toLocaleString()}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              {p.feeNote && <p className="mt-4 text-sm text-red-50">{p.feeNote}</p>}
            </div>
          </section>
        )}

        {/* 04 CONTACT AND HOURS */}
        <section id="contact" className="scroll-mt-36 py-16 lg:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Eyebrow n="04">Contact and hours</Eyebrow>
            <h2 className="disp mt-4 text-3xl md:text-4xl font-medium max-w-xl leading-tight">Talk to our admissions team</h2>
            <div className="mt-10 grid gap-5 lg:grid-cols-12">
              <div className="grid gap-5 lg:col-span-5">
                <motion.a {...inView()} href={`tel:${PHONE}`} className="group relative overflow-hidden rounded-2xl bg-brand-red p-7 text-white shadow-xl shadow-red-900/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                  <Phone className="h-6 w-6 text-amber-300" />
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-100">Admissions phone</p>
                  <p className="disp mt-1 text-3xl font-medium">{PHONE_LABEL}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold group-hover:gap-3 transition-all">Call now <ArrowRight size={16} /></span>
                </motion.a>
                <motion.a {...inView(1)} href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="group rounded-2xl border border-black/10 bg-white p-7 hover:shadow-xl hover:shadow-black/5 transition-shadow focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                  <MessageCircle className="h-6 w-6 text-[#25A244]" />
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5B4A46]">WhatsApp admissions</p>
                  <p className="disp mt-1 text-3xl font-medium">Chat with us</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-red group-hover:gap-3 transition-all">Open WhatsApp <ArrowRight size={16} /></span>
                </motion.a>
              </div>
              <motion.div {...inView(1)} className="rounded-2xl border border-black/10 bg-white p-7 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="disp text-2xl font-medium">Registration days and times</h3>
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${st.open ? 'bg-green-100 text-green-800' : 'bg-red-50 text-brand-red'}`}>
                    <span className={`h-2 w-2 rounded-full ${st.open ? 'bg-green-600 animate-pulse' : 'bg-brand-red'}`} />{st.open ? 'Open now' : 'Closed now'}
                  </span>
                </div>
                <ul className="mt-5 divide-y divide-black/10">
                  {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                    const on = schedule.days.includes(d); const today = now.day === d;
                    return (
                      <li key={d} className={`flex items-center justify-between px-3 py-3 text-[15px] rounded-lg ${today ? 'bg-red-50 font-semibold text-brand-red' : ''}`}>
                        <span>{dayNames[d]}{today && <span className="ml-2 rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Today</span>}</span>
                        <span className={on ? '' : 'text-[#5B4A46]/70'}>{on ? `${fmt12(schedule.open)} to ${fmt12(schedule.close)}` : 'Closed'}</span>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 05 APPLY ONLINE */}
        <section id="apply" className="scroll-mt-36 relative bg-brand-red text-white py-16 lg:py-24 overflow-hidden">
          <div className={dots} aria-hidden="true" />
          <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={{ backgroundImage: grain }} aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Eyebrow n="05" light>Apply online</Eyebrow>
              <h2 className="disp mt-4 text-3xl md:text-4xl font-medium leading-tight">Start your application in three minutes</h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-red-50">Tell us about you and your child. When you press send, your details open in WhatsApp or email, ready for our admissions team to reply.</p>
              <ul className="mt-8 space-y-4 text-sm">
                {[[ClipboardList, 'Three short steps, then review'], [Send, 'Sent straight to our admissions team'], [FileText, 'We reply with the next steps and the documents to bring']].map(([Icon, t]) => (
                  <li key={t} className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15"><Icon size={17} className="text-amber-300" /></span>{t}</li>
                ))}
              </ul>
            </div>

            <motion.div ref={formRef} {...inView(1)} className="scroll-mt-40 lg:col-span-7 rounded-2xl bg-white p-6 text-[#1C1210] shadow-2xl shadow-black/25 sm:p-8">
              {sent ? (
                <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center">
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.15 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-red text-white"><Check size={30} strokeWidth={3} /></motion.span>
                  <h3 className="disp mt-5 text-2xl font-medium">Thank you, {f.parent.split(' ')[0]}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-[15px] text-[#5B4A46]">Your application for {f.child} is ready to send. If WhatsApp or your email did not open, use the buttons again, or call us on {PHONE_LABEL}.</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-darkRed transition-colors"><MessageCircle size={16} /> Send again on WhatsApp</a>
                    <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold hover:bg-black/5 transition-colors"><RotateCcw size={15} /> New application</button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <ol className="mb-7 flex items-center gap-3" aria-label="Form progress">
                    {['Parent', 'Child', 'Review'].map((t, i) => (
                      <li key={t} className="flex flex-1 items-center gap-3 last:flex-none">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${i <= step ? 'bg-brand-red text-white' : 'bg-black/10 text-[#5B4A46]'}`}>{i < step ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
                        <span className={`hidden text-sm font-semibold sm:block ${i === step ? '' : 'text-[#5B4A46]'}`}>{t}</span>
                        {i < 2 && <span className="h-px flex-1 bg-black/10"><motion.span initial={false} animate={{ scaleX: i < step ? 1 : 0 }} transition={{ duration: 0.4 }} className="block h-full origin-left bg-brand-red" /></span>}
                      </li>
                    ))}
                  </ol>
                  <div key={step} className="mm-in min-h-[340px] space-y-4">
                      {step === 0 && (<>
                        <h3 className="disp text-xl font-medium">About you</h3>
                        <Field label="Parent or guardian name" error={errs.parent}><input className={inputCls} value={f.parent} onChange={set('parent')} autoComplete="name" /></Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Phone number" error={errs.phone}><input className={inputCls} type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
                          <Field label="Email (optional)"><input className={inputCls} type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
                        </div>
                      </>)}
                      {step === 1 && (<>
                        <h3 className="disp text-xl font-medium">About your child</h3>
                        <Field label="Child’s full name" error={errs.child}><input className={inputCls} value={f.child} onChange={set('child')} /></Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Date of birth"><input className={inputCls} type="date" value={f.dob} onChange={set('dob')} /></Field>
                          <Field label="Class applying for" error={errs.level}>
                            <select className={inputCls} value={f.level} onChange={set('level')}>
                              <option value="">Choose a class</option>
                              {levels.map(([g, items]) => <optgroup key={g} label={g}>{items.map((x) => <option key={x}>{x}</option>)}</optgroup>)}
                            </select>
                          </Field>
                        </div>
                        <div>
                          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Section</span>
                          <Seg id="sec" value={f.section} onChange={(v) => setF((s) => ({ ...s, section: v }))} options={[['Day', 'Day'], ['Boarding', 'Boarding']]} />
                        </div>
                        <Field label="Previous school (optional)"><input className={inputCls} value={f.prev} onChange={set('prev')} /></Field>
                      </>)}
                      {step === 2 && (<>
                        <h3 className="disp text-xl font-medium">Check and send</h3>
                        <dl className="divide-y divide-black/10 rounded-xl border border-black/10 text-sm">
                          {[['Parent or guardian', f.parent], ['Phone', f.phone], ['Email', f.email || '-'], ['Child', f.child], ['Date of birth', f.dob || '-'], ['Class', f.level], ['Section', f.section], ['Previous school', f.prev || '-']].map(([k, v]) => (
                            <div key={k} className="flex justify-between gap-4 px-4 py-2.5"><dt className="text-[#5B4A46]">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
                          ))}
                        </dl>
                        <Field label="Anything else we should know? (optional)"><textarea rows={3} className={inputCls} value={f.note} onChange={set('note')} /></Field>
                      </>)}
                    </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                    {step > 0 ? <button onClick={() => setStep((s) => s - 1)} className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-black/5 transition-colors">Back</button> : <span />}
                    {step < 2 ? (
                      <button onClick={nextStep} className="mm-sheen inline-flex items-center gap-2 rounded-full bg-brand-red px-7 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 hover:bg-brand-darkRed transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">Continue <ArrowRight size={16} /></button>
                    ) : (
                      <div className="flex flex-wrap gap-3">
                        <a href={mailLink} onClick={markSent} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-3 text-sm font-semibold hover:bg-black/5 transition-colors"><Mail size={16} /> Send by email</a>
                        <a href={waLink} target="_blank" rel="noreferrer" onClick={markSent} className="mm-sheen inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 hover:bg-brand-darkRed transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300"><MessageCircle size={16} /> Send on WhatsApp</a>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>

      </div>
    </MotionConfig>
  );
}