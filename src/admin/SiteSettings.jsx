// src/admin/SiteSettings.jsx
// Studio "School details": identity, motto, logo, contacts and office hours.
import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Check, AlertCircle, RotateCcw } from 'lucide-react';
import { db } from '../firebase';
import { deepMerge } from '../lib/content';
import { siteDefaults, digits, intl } from '../lib/site';
import PhotoUploader from './PhotoUploader';

const lab = 'mb-1.5 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]';
const inp = 'w-full rounded-xl border border-black/15 bg-[#EDE4DD] px-4 py-3 text-[15px] text-[#1C1210] outline-none transition focus:border-brand-red focus:bg-[#FCFBF9] focus:ring-4 focus:ring-red-200/50';
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const order = [1, 2, 3, 4, 5, 6, 0];

function Field({ id, label, max, value, error, help, children }) {
  return (
    <div>
      <label htmlFor={id} className={lab}><span>{label}</span>{max && <span className="font-medium normal-case tracking-normal">{String(value).length}/{max}</span>}</label>
      {children}
      {help && <p className="mt-1 text-xs text-[#5B4A46]">{help}</p>}
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-brand-red">{error}</p>}
    </div>
  );
}

const Card = ({ num, title, text, children }) => (
  <section className="overflow-hidden rounded-2xl border border-black/15 bg-[#FAF7F4] shadow-[0_2px_12px_rgba(24,12,11,0.07)]">
    <div className="flex items-start gap-3.5 border-b border-black/10 bg-[#EFE7E1] px-6 py-4">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-red text-xs font-bold tabular-nums text-white shadow-xs">{num}</span>
      <div>
        <h2 className="disp text-lg font-semibold text-[#1C1210]">{title}</h2>
        {text && <p className="mt-0.5 text-xs text-[#5B4A46]">{text}</p>}
      </div>
    </div>
    <div className="grid gap-5 p-6">{children}</div>
  </section>
);

export default function SiteSettings() {
  const [saved, setSaved] = useState(null);
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    getDoc(doc(db, 'settings', 'site'))
      .then((snap) => { const d = deepMerge(siteDefaults, snap.exists() ? snap.data() : undefined); setSaved(d); setF(d); })
      .catch(() => setLoadError('Could not load the school details. Please check your internet and sign in again.'));
  }, []);

  if (loadError) return <p role="alert" className="rounded-xl border border-brand-red/25 bg-red-50 px-4 py-3 text-sm font-semibold text-brand-red">{loadError}</p>;
  if (!f) return <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-red/20 border-t-brand-red" /></div>;

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const setHours = (k, v) => setF((s) => ({ ...s, hours: { ...s.hours, [k]: v } }));
  const toggleDay = (d) => setHours('days', f.hours.days.includes(d) ? f.hours.days.filter((x) => x !== d) : [...f.hours.days, d].sort());
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);

  const validate = () => {
    const e = {};
    if (!f.schoolName.trim()) e.schoolName = 'Please enter the school name.';
    if (!f.motto.trim()) e.motto = 'Please enter the school motto.';
    if (digits(f.phone).length < 9) e.phone = 'Please enter a full phone number.';
    if (digits(f.whatsapp).length < 9) e.whatsapp = 'Please enter a full WhatsApp number.';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
    if (!f.address.trim()) e.address = 'Please enter the address.';
    if (!f.directorName.trim()) e.directorName = 'Please enter the director’s name.';
    if (f.hours.days.length && f.hours.open >= f.hours.close) e.hours = 'Closing time must be after opening time.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setMsg(null);
    if (!validate()) { setMsg({ ok: false, text: 'Please fix the highlighted fields.' }); return; }
    const clean = { ...f };
    ['schoolName', 'schoolType', 'motto', 'curriculum', 'sectionsBadge', 'phone', 'whatsapp', 'email', 'address', 'poBox', 'mapQuery', 'directorName'].forEach((k) => { clean[k] = String(clean[k] || '').trim(); });
    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), { ...clean, updatedAt: serverTimestamp() });
      setSaved(clean); setF(clean);
      setMsg({ ok: true, text: 'Saved. The website will use these details.' });
    } catch (err) {
      setMsg({ ok: false, text: err.code === 'permission-denied' ? 'The database refused this. Please sign out, sign in again, and use the admin account.' : 'Could not save. Please check your internet and try again.' });
    }
    setBusy(false);
  };

  return (
    <form onSubmit={save} noValidate className="space-y-6">
      <div>
        <h1 className="disp text-3xl font-semibold text-[#1C1210]">School details</h1>
        <p className="mt-1 max-w-xl text-sm text-[#5B4A46]">Your school’s identity, motto, logo, contacts and office hours. Change them once here to update every page.</p>
      </div>

      <div className="grid gap-6">
        <Card num="01" title="School identity & motto" text="Used in the header, footer, motto bands and across the website.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="schoolName" label="School name" max={40} value={f.schoolName} error={errors.schoolName}><input id="schoolName" className={inp} maxLength={40} value={f.schoolName} onChange={(e) => set('schoolName', e.target.value)} /></Field>
            <Field id="schoolType" label="School type" max={40} value={f.schoolType} help="For example: Primary School, High School, Academy."><input id="schoolType" className={inp} maxLength={40} value={f.schoolType} onChange={(e) => set('schoolType', e.target.value)} /></Field>
          </div>
          <Field id="motto" label="School motto" max={80} value={f.motto} error={errors.motto}><input id="motto" className={inp} maxLength={80} value={f.motto} onChange={(e) => set('motto', e.target.value)} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="curriculum" label="Curriculum" max={60} value={f.curriculum}><input id="curriculum" className={inp} maxLength={60} value={f.curriculum} onChange={(e) => set('curriculum', e.target.value)} /></Field>
            <Field id="sectionsBadge" label="Sections label" max={40} value={f.sectionsBadge}><input id="sectionsBadge" className={inp} maxLength={40} value={f.sectionsBadge} onChange={(e) => set('sectionsBadge', e.target.value)} /></Field>
          </div>
          <PhotoUploader compact label="School logo (optional — leave empty to use built-in logo)" value={f.logo || ''} onChange={(x) => set('logo', x)} aspect="1/1" />
        </Card>

        <Card num="02" title="Phone and email">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="phone" label="Phone number" error={errors.phone} help="Shown on the site and used for “Call” buttons."><input id="phone" className={inp} value={f.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" /></Field>
            <Field id="whatsapp" label="WhatsApp number" error={errors.whatsapp} help={intl(f.whatsapp) ? `WhatsApp will open: +${intl(f.whatsapp)}` : ''}><input id="whatsapp" className={inp} value={f.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} inputMode="tel" /></Field>
          </div>
          <Field id="email" label="Email address" error={errors.email}><input id="email" type="email" className={inp} value={f.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field id="directorName" label="Director’s name" error={errors.directorName} help="Shown next to the phone number in the top bar."><input id="directorName" className={inp} value={f.directorName} maxLength={60} onChange={(e) => set('directorName', e.target.value)} /></Field>
        </Card>

        <Card num="03" title="Where to find the school">
          <Field id="address" label="Address" max={90} value={f.address} error={errors.address}><input id="address" className={inp} maxLength={90} value={f.address} onChange={(e) => set('address', e.target.value)} /></Field>
          <Field id="poBox" label="Postal address (P.O. Box)" max={60} value={f.poBox}><input id="poBox" className={inp} maxLength={60} value={f.poBox} onChange={(e) => set('poBox', e.target.value)} /></Field>
          <Field id="mapQuery" label="What the map should search for" max={120} value={f.mapQuery} help="Used by the map and “Get directions”. Include the school name and area."><input id="mapQuery" className={inp} maxLength={120} value={f.mapQuery} onChange={(e) => set('mapQuery', e.target.value)} /></Field>
        </Card>

        <Card num="04" title="Office hours" text="Used for the “Open now” message on the Contact and Admissions pages.">
          <div>
            <span className={lab}>Open on</span>
            <div className="flex flex-wrap gap-2">
              {order.map((d) => (
                <button key={d} type="button" aria-pressed={f.hours.days.includes(d)} onClick={() => toggleDay(d)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 ${f.hours.days.includes(d) ? 'border-brand-red bg-brand-red text-white shadow-sm' : 'border-black/15 bg-[#EDE4DD] text-[#1C1210] hover:border-brand-red'}`}>{dayNames[d].slice(0, 3)}</button>
              ))}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="open" label="Opens at"><input id="open" type="time" className={inp} value={f.hours.open} onChange={(e) => setHours('open', e.target.value)} /></Field>
            <Field id="close" label="Closes at" error={errors.hours}><input id="close" type="time" className={inp} value={f.hours.close} onChange={(e) => setHours('close', e.target.value)} /></Field>
          </div>
        </Card>
      </div>

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/15 bg-[#EFE7E1]/95 px-5 py-3.5 shadow-xl backdrop-blur-md">
        <p role="status" className={`flex items-center gap-2 text-sm font-semibold ${msg ? (msg.ok ? 'text-emerald-800' : 'text-brand-red') : 'text-[#5B4A46]'}`}>
          {msg ? (msg.ok ? <Check size={16} /> : <AlertCircle size={16} />) : null}{msg ? msg.text : dirty ? 'You have unsaved changes.' : 'Everything is saved.'}
        </p>
        <div className="flex gap-2.5">
          <button type="button" disabled={!dirty || busy} onClick={() => { setF(saved); setErrors({}); setMsg(null); }} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#FAF7F4] px-4 py-2 text-sm font-semibold text-[#1C1210] hover:bg-white disabled:opacity-40"><RotateCcw size={15} /> Undo</button>
          <button type="submit" disabled={!dirty || busy} className="inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-2 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-brand-darkRed disabled:opacity-50">{busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check size={16} />} Save</button>
        </div>
      </div>
    </form>
  );
}