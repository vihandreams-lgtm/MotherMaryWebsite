// src/admin/PageEditor.jsx
// Studio "Page text" CMS: numbered sections, matte anti-glare cards, and list editors.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Check, AlertCircle, RotateCcw, ExternalLink, Plus, Trash2, ArrowUp, ArrowDown, Home, Info, GraduationCap, Sparkles, Phone } from 'lucide-react';
import { db } from '../firebase';
import { deepMerge } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import PhotoUploader from './PhotoUploader';

const lab = 'mb-1.5 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]';
const inp = 'w-full rounded-xl border border-black/15 bg-[#EDE4DD] px-4 py-3 text-[15px] text-[#1C1210] outline-none transition focus:border-brand-red focus:bg-[#FCFBF9] focus:ring-4 focus:ring-red-200/50';
const subInp = 'w-full rounded-xl border border-black/15 bg-[#FAF7F4] px-4 py-3 text-[15px] text-[#1C1210] outline-none transition focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-red-200/50';

const tabs = [
  { key: 'home', label: 'Home', path: '/', icon: Home },
  { key: 'about', label: 'About Us', path: '/about', icon: Info },
  { key: 'admissions', label: 'Admissions', path: '/admissions', icon: GraduationCap },
  { key: 'studentLife', label: 'Student Life', path: '/student-life', icon: Sparkles },
  { key: 'contact', label: 'Contact', path: '/contact', icon: Phone },
];

const sections = {
  home: [
    {
      title: 'Top banner (Hero)',
      fields: [
        { key: 'badge', label: 'Yellow badge wording', type: 'text', max: 40 },
        { key: 'words', label: 'Rotating words (comma-separated)', type: 'text', max: 140, help: 'Cycles in the big headline, e.g. music, sport, art, science' },
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 3, max: 320 },
        { key: 'heroBadgeTitle', label: 'Floating white card title', type: 'text', max: 40 },
        { key: 'heroBadgeSub', label: 'Floating white card subtitle', type: 'text', max: 50 },
        { key: 'heroHighlights', label: 'Three check highlights (one per line)', type: 'textarea', rows: 3, max: 160 },
        { key: 'heroMainPhoto', label: 'Main arch photo', type: 'photo', aspect: '4/5' },
        { key: 'heroSmallPhoto', label: 'Small tilted photo', type: 'photo', aspect: '1/1' },
      ],
    },
    {
      title: 'Welcome & middle photo band',
      fields: [
        { key: 'welcomeTitle', label: 'Welcome big heading', type: 'textarea', rows: 2, max: 160 },
        { key: 'welcomeP1', label: 'Welcome paragraph 1', type: 'textarea', rows: 3, max: 360 },
        { key: 'welcomeP2', label: 'Welcome paragraph 2', type: 'textarea', rows: 3, max: 360 },
        { key: 'bandQuote', label: 'Quote over the full-width photo', type: 'text', max: 120 },
        { key: 'bandPhoto', label: 'Full-width background photo', type: 'photo', aspect: '16/9' },
      ],
    },
    {
      title: 'What makes the school different (Pillars)',
      fields: [
        { key: 'pillarsHeading', label: 'Section heading', type: 'text', max: 100 },
        {
          key: 'pillars', label: 'Pillars', type: 'list', singular: 'pillar',
          blank: { title: '', text: '' },
          itemFields: [
            { key: 'title', label: 'Title', type: 'text', max: 50 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 220 },
          ],
        },
      ],
    },
    {
      title: 'Message from the Director',
      fields: [
        { key: 'directorHeading', label: 'Section heading', type: 'text', max: 70 },
        { key: 'directorQuote', label: 'Director’s quote', type: 'textarea', rows: 3, max: 340 },
        { key: 'directorPhoto', label: 'Director’s photo', type: 'photo', aspect: '3/4' },
      ],
    },
    {
      title: 'Learning spaces',
      text: 'Remove “Boarding section” if you are setting up a day-only school.',
      fields: [
        { key: 'spacesHeading', label: 'Section heading', type: 'text', max: 100 },
        {
          key: 'spaces', label: 'Spaces', type: 'list', singular: 'space',
          blank: { title: '', text: '', photo: '' },
          itemFields: [
            { key: 'title', label: 'Space name', type: 'text', max: 40 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 200 },
            { key: 'photo', label: 'Photo', type: 'photo', aspect: '4/3' },
          ],
        },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 100 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
      ],
    },
  ],

  about: [
    {
      title: 'Top banner & At-a-glance facts',
      fields: [
        { key: 'heroText', label: 'Top intro paragraph', type: 'textarea', rows: 3, max: 300 },
        { key: 'sectionsText', label: 'Sections summary', type: 'text', max: 60 },
        { key: 'levelsText', label: 'School levels', type: 'text', max: 60 },
      ],
    },
    {
      title: 'Welcome & story',
      fields: [
        { key: 'welcomePhoto', label: 'Welcome photo', type: 'photo', aspect: '4/5' },
        { key: 'welcomeTitle', label: 'Welcome heading', type: 'text', max: 90 },
        { key: 'welcomeP1', label: 'Paragraph 1', type: 'textarea', rows: 3, max: 340 },
        { key: 'welcomeP2', label: 'Paragraph 2', type: 'textarea', rows: 3, max: 340 },
        { key: 'welcomeStory', label: 'Our story / history (optional)', type: 'textarea', rows: 3, max: 500 },
      ],
    },
    {
      title: 'Mission, Vision & Motto',
      text: 'The school motto wording itself is edited in School details.',
      fields: [
        { key: 'mission', label: 'Mission statement', type: 'textarea', rows: 3, max: 360 },
        { key: 'vision', label: 'Vision statement', type: 'textarea', rows: 3, max: 360 },
        { key: 'mottoText', label: 'Motto explanation', type: 'textarea', rows: 3, max: 360 },
      ],
    },
    {
      title: 'School values',
      fields: [
        {
          key: 'values', label: 'Values', type: 'list', singular: 'value',
          blank: { title: '', text: '' },
          itemFields: [
            { key: 'title', label: 'Value name', type: 'text', max: 35 },
            { key: 'text', label: 'Meaning', type: 'textarea', rows: 2, max: 180 },
          ],
        },
      ],
    },
    {
      title: 'Messages from our leaders',
      fields: [
        {
          key: 'leaders', label: 'Leaders', type: 'list', singular: 'leader',
          blank: { role: '', name: '', photo: '', message: '' },
          itemFields: [
            { key: 'role', label: 'Role (e.g. Director, Head Teacher)', type: 'text', max: 40 },
            { key: 'name', label: 'Full name (leave blank on Director to use School details)', type: 'text', max: 60 },
            { key: 'photo', label: 'Portrait photo (optional — initials shown if empty)', type: 'photo', aspect: '3/4' },
            { key: 'message', label: 'Message', type: 'textarea', rows: 3, max: 500 },
          ],
        },
      ],
    },
    {
      title: 'Our teachers (all categories)',
      text: 'Edit, add or remove teacher teams (for example Kindergarten, Classroom, Co-curricular).',
      fields: [
        {
          key: 'teachers', label: 'Teacher categories', type: 'list', singular: 'teacher category',
          blank: { key: 'class', tab: '', photo: '', what: '', how: '', why: '' },
          itemFields: [
            { key: 'tab', label: 'Category name (e.g. Kindergarten, Classroom, Co-curricular)', type: 'text', max: 30 },
            { key: 'key', label: 'Icon style', type: 'select', options: [['kg', 'Early years / Kindergarten'], ['class', 'Classroom / Academics'], ['co', 'Sports & Co-curricular']] },
            { key: 'photo', label: 'Team photo', type: 'photo', aspect: '16/9' },
            { key: 'what', label: 'What they do', type: 'textarea', rows: 2, max: 280 },
            { key: 'how', label: 'How they do it', type: 'textarea', rows: 2, max: 280 },
            { key: 'why', label: 'Why it matters', type: 'textarea', rows: 2, max: 280 },
          ],
        },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
      ],
    },
  ],

  admissions: [
    {
      title: 'Top banner & How to apply',
      fields: [
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 3, max: 300 },
        {
          key: 'steps', label: 'Application steps', type: 'list', singular: 'step',
          blank: { title: '', text: '' },
          itemFields: [
            { key: 'title', label: 'Step title', type: 'text', max: 40 },
            { key: 'text', label: 'Step description', type: 'textarea', rows: 2, max: 180 },
          ],
        },
      ],
    },
    {
      title: 'What to bring (Requirements)',
      text: 'Write one item per line. Leave a checklist empty to hide that tab.',
      fields: [
        { key: 'nurseryTitle', label: 'First tab label', type: 'text', max: 30 },
        { key: 'nurseryRequirements', label: 'First tab checklist', type: 'textarea', rows: 5, max: 900 },
        { key: 'primaryTitle', label: 'Second tab label', type: 'text', max: 30 },
        { key: 'primaryRequirements', label: 'Second tab checklist', type: 'textarea', rows: 5, max: 900 },
      ],
    },
    {
      title: 'Fees structure (UGX)',
      text: 'Leave amount blank to show “Ask admissions”. Remove all Boarding rows if day-only.',
      fields: [
        {
          key: 'dayFees', label: 'Day section fees', type: 'list', singular: 'day fee row',
          blank: { label: '', amount: '' },
          itemFields: [
            { key: 'label', label: 'Class / level', type: 'text', max: 60 },
            { key: 'amount', label: 'Amount in UGX (numbers only, or blank)', type: 'number' },
          ],
        },
        {
          key: 'boardingFees', label: 'Boarding section fees', type: 'list', singular: 'boarding fee row',
          blank: { label: '', amount: '' },
          itemFields: [
            { key: 'label', label: 'Class / level', type: 'text', max: 60 },
            { key: 'amount', label: 'Amount in UGX (numbers only, or blank)', type: 'number' },
          ],
        },
        { key: 'feeNote', label: 'Note under the fees table', type: 'text', max: 180 },
      ],
    },
    {
      title: 'Classes in the online application form',
      fields: [
        { key: 'nurseryClasses', label: 'First group classes (comma-separated, or blank to hide)', type: 'text', max: 140 },
        { key: 'primaryClasses', label: 'Second group classes (comma-separated)', type: 'text', max: 140 },
      ],
    },
  ],

  studentLife: [
    {
      title: 'Top banner',
      fields: [
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 2, max: 260 },
        { key: 'heroTag1', label: 'Yellow floating pill', type: 'text', max: 30 },
        { key: 'heroTag2', label: 'White floating pill', type: 'text', max: 30 },
      ],
    },
    {
      title: 'Featured activity rows (big photo sliders)',
      fields: [
        {
          key: 'features', label: 'Featured activities', type: 'list', singular: 'activity row',
          blank: { id: 'activity', title: '', text: '', tags: '', photo1: '', photo2: '' },
          itemFields: [
            { key: 'title', label: 'Activity title', type: 'text', max: 40 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 300 },
            { key: 'tags', label: 'Tags (comma-separated)', type: 'text', max: 100 },
            { key: 'photo1', label: 'Photo 1', type: 'photo', aspect: '16/10' },
            { key: 'photo2', label: 'Photo 2 (optional)', type: 'photo', aspect: '16/10' },
          ],
        },
      ],
    },
    {
      title: 'More ways to shine (activity cards)',
      fields: [
        {
          key: 'cards', label: 'Activity cards', type: 'list', singular: 'activity card',
          blank: { id: 'card', title: '', text: '', tags: '', photo: '' },
          itemFields: [
            { key: 'title', label: 'Card title', type: 'text', max: 40 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 220 },
            { key: 'tags', label: 'Tags (comma-separated)', type: 'text', max: 80 },
            { key: 'photo', label: 'Photo', type: 'photo', aspect: '16/10' },
          ],
        },
      ],
    },
    {
      title: 'School uniform & Sportswear',
      fields: [
        { key: 'uniformOfficialText', label: 'Official uniform description', type: 'textarea', rows: 2, max: 240 },
        { key: 'uniformOfficialPhoto1', label: 'Official uniform photo 1', type: 'photo', aspect: '16/10' },
        { key: 'uniformOfficialPhoto2', label: 'Official uniform photo 2 (optional)', type: 'photo', aspect: '16/10' },
        { key: 'uniformBoysText', label: 'Boys sportswear description', type: 'textarea', rows: 2, max: 240 },
        { key: 'uniformBoysPhoto1', label: 'Boys sportswear photo 1', type: 'photo', aspect: '16/10' },
        { key: 'uniformBoysPhoto2', label: 'Boys sportswear photo 2 (optional)', type: 'photo', aspect: '16/10' },
        { key: 'uniformGirlsText', label: 'Girls sportswear description', type: 'textarea', rows: 2, max: 240 },
        { key: 'uniformGirlsPhoto1', label: 'Girls sportswear photo 1', type: 'photo', aspect: '16/10' },
        { key: 'uniformGirlsPhoto2', label: 'Girls sportswear photo 2 (optional)', type: 'photo', aspect: '16/10' },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
      ],
    },
  ],

  contact: [
    {
      title: 'Top banner, Topics & Directions',
      fields: [
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 3, max: 260 },
        { key: 'topics', label: 'Message form topics (comma-separated)', type: 'text', max: 160 },
        { key: 'landmarks', label: 'Landmarks / directions tip (optional)', type: 'textarea', rows: 2, max: 220, help: 'For example: Opposite Buloba market stage, 200m off Mityana Road.' },
      ],
    },
    {
      title: 'Quick answers (FAQs)',
      fields: [
        {
          key: 'faqs', label: 'Questions & answers', type: 'list', singular: 'question',
          blank: { q: '', a: '' },
          itemFields: [
            { key: 'q', label: 'Question', type: 'text', max: 120 },
            { key: 'a', label: 'Answer', type: 'textarea', rows: 2, max: 400 },
          ],
        },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
      ],
    },
  ],
};

function renderInput(field, val, setVal, id, cls = inp) {
  if (field.type === 'photo') {
    return <PhotoUploader key={id} compact label={field.label} value={val} onChange={setVal} aspect={field.aspect || '16/10'} />;
  }
  return (
    <div key={id}>
      <label htmlFor={id} className={lab}>
        <span>{field.label}</span>
        {field.max && <span className="font-medium normal-case tracking-normal">{String(val).length}/{field.max}</span>}
      </label>
      {field.type === 'textarea' ? (
        <textarea id={id} rows={field.rows || 3} maxLength={field.max} value={val} onChange={(e) => setVal(e.target.value)} className={cls} />
      ) : field.type === 'select' ? (
        <select id={id} value={val} onChange={(e) => setVal(e.target.value)} className={cls}>
          {field.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      ) : (
        <input id={id} type={field.type === 'number' ? 'number' : 'text'} min={field.type === 'number' ? 0 : undefined} maxLength={field.max} value={val} onChange={(e) => setVal(e.target.value)} className={cls} />
      )}
      {field.help && <p className="mt-1 text-xs text-[#5B4A46]">{field.help}</p>}
    </div>
  );
}

function ListField({ field, items, onChange, prefix }) {
  const list = Array.isArray(items) ? items : [];
  const update = (idx, key, val) => onChange(list.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= list.length) return;
    const copy = [...list];
    [copy[idx], copy[j]] = [copy[j], copy[idx]];
    onChange(copy);
  };
  const remove = (idx) => onChange(list.filter((_, i) => i !== idx));
  const add = () => onChange([...list, { ...field.blank, ...(field.blank.id ? { id: `${field.blank.id}-${Date.now()}` } : {}) }]);

  return (
    <div className="space-y-4">
      {list.length === 0 && (
        <p className="rounded-xl border border-dashed border-black/25 bg-[#EFE7E1] px-4 py-5 text-center text-sm text-[#5B4A46]">
          No {field.label.toLowerCase()} yet. Click below to add one (or leave empty to hide this section).
        </p>
      )}
      {list.map((it, idx) => (
        <div key={idx} className="rounded-xl border border-black/15 bg-[#EFE7E1] p-4 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-black/10 pb-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1C1210]">
              <span className="rounded-md bg-brand-red px-2 py-0.5 text-[10px] text-white">#{idx + 1}</span>
              {it.title || it.tab || it.role || it.label || it.q || field.singular}
            </span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move up" className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-[#FAF7F4] text-[#5B4A46] hover:border-brand-red hover:text-brand-red disabled:opacity-35"><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(idx, 1)} disabled={idx === list.length - 1} aria-label="Move down" className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-[#FAF7F4] text-[#5B4A46] hover:border-brand-red hover:text-brand-red disabled:opacity-35"><ArrowDown size={14} /></button>
              <button type="button" onClick={() => remove(idx)} aria-label="Remove item" className="ml-1 inline-flex h-8 items-center gap-1 rounded-full border border-brand-red/30 bg-[#FAF7F4] px-3 text-xs font-semibold text-brand-red hover:bg-brand-red hover:text-white"><Trash2 size={13} /> Remove</button>
            </div>
          </div>
          <div className="grid gap-4">
            {field.itemFields.map((sf) => renderInput(sf, it[sf.key] ?? '', (v) => update(idx, sf.key, v), `${prefix}-${idx}-${sf.key}`, subInp))}
          </div>
        </div>
      ))}
      <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-full border border-brand-red/35 bg-[#FAF7F4] px-4 py-2 text-sm font-semibold text-brand-red shadow-xs transition-colors hover:bg-brand-red hover:text-white">
        <Plus size={15} /> Add {field.singular}
      </button>
    </div>
  );
}

export default function PageEditor() {
  const [tab, setTab] = useState('home');
  const [saved, setSaved] = useState(null);
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let dead = false;
    setSaved(null); setF(null); setMsg(null); setLoadError('');
    getDoc(doc(db, 'pages', tab))
      .then((snap) => {
        if (dead) return;
        const d = deepMerge(pageDefaults[tab], snap.exists() ? snap.data() : undefined);
        const cleanDoc = {};
        Object.keys(pageDefaults[tab]).forEach((k) => { cleanDoc[k] = d[k]; });
        setSaved(cleanDoc); setF(cleanDoc);
      })
      .catch(() => { if (!dead) setLoadError('Could not load this page. Please check your internet and sign in again.'); });
    return () => { dead = true; };
  }, [tab]);

  const currentTab = tabs.find((t) => t.key === tab);
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const dirty = f && saved && JSON.stringify(f) !== JSON.stringify(saved);

  const trimValues = (val) => {
    if (val === undefined || val === null) return '';
    if (typeof val === 'string') return val.trim();
    if (Array.isArray(val)) return val.map(trimValues);
    if (typeof val === 'object') {
      const out = {};
      Object.keys(val).forEach((k) => {
        if (val[k] !== undefined) out[k] = trimValues(val[k]);
      });
      return out;
    }
    return val;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setMsg(null);
    const clean = trimValues(f);
    setBusy(true);
    try {
      await setDoc(doc(db, 'pages', tab), { ...clean, updatedAt: serverTimestamp() });
      setSaved(clean); setF(clean);
      setMsg({ ok: true, text: `Saved. The ${currentTab.label} page will use these updates.` });
    } catch (err) {
      console.error('PageEditor save failed:', err);
      setMsg({ ok: false, text: err.code === 'permission-denied' ? 'The database refused this. Please sign out, sign in again, and use the admin account.' : `Could not save (${err.message || 'please try again'}).` });
    }
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="disp text-3xl font-semibold text-[#1C1210]">Page text</h1>
          <p className="mt-1 max-w-xl text-sm text-[#5B4A46]">Edit wording, teachers, values, school fees, FAQs and photos for every page.</p>
        </div>
        <Link to={currentTab.path} target="_blank" className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#FAF7F4] px-4 py-2.5 text-sm font-semibold text-[#1C1210] shadow-xs transition-colors hover:border-brand-red hover:text-brand-red">
          <ExternalLink size={15} /> View {currentTab.label}
        </Link>
      </div>

      <div role="tablist" aria-label="Choose a page" className="flex flex-wrap gap-1.5 rounded-2xl border border-black/15 bg-[#EFE7E1] p-1.5 shadow-xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button key={t.key} role="tab" aria-selected={active} onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${active ? 'bg-brand-red text-white shadow-md shadow-red-900/20' : 'bg-[#FAF7F4]/70 text-[#1C1210] hover:bg-[#FAF7F4] hover:text-brand-red'}`}>
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {loadError && <p role="alert" className="rounded-xl border border-brand-red/25 bg-red-50 px-4 py-3 text-sm font-semibold text-brand-red">{loadError}</p>}
      {!f && !loadError && <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-red/20 border-t-brand-red" /></div>}

      {f && (
        <form onSubmit={save} noValidate className="space-y-6">
          {sections[tab].map((sec, idx) => (
            <section key={sec.title} className="overflow-hidden rounded-2xl border border-black/15 bg-[#FAF7F4] shadow-[0_2px_12px_rgba(24,12,11,0.07)]">
              <div className="flex items-start gap-3.5 border-b border-black/10 bg-[#EFE7E1] px-6 py-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-red text-xs font-bold tabular-nums text-white shadow-xs">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2 className="disp text-lg font-semibold text-[#1C1210]">{sec.title}</h2>
                  {sec.text && <p className="mt-0.5 text-xs text-[#5B4A46]">{sec.text}</p>}
                </div>
              </div>
              <div className="grid gap-5 p-6">
                {sec.fields.map((field) => {
                  const id = `p-${tab}-${field.key}`;
                  if (field.type === 'list') {
                    return <ListField key={id} field={field} items={f[field.key]} onChange={(val) => set(field.key, val)} prefix={id} />;
                  }
                  return renderInput(field, f[field.key] ?? '', (val) => set(field.key, val), id);
                })}
              </div>
            </section>
          ))}

          <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/15 bg-[#EFE7E1]/95 px-5 py-3.5 shadow-xl backdrop-blur-md">
            <p role="status" className={`flex items-center gap-2 text-sm font-semibold ${msg ? (msg.ok ? 'text-emerald-800' : 'text-brand-red') : 'text-[#5B4A46]'}`}>
              {msg ? (msg.ok ? <Check size={16} /> : <AlertCircle size={16} />) : null}
              {msg ? msg.text : dirty ? 'You have unsaved changes.' : 'Everything is saved.'}
            </p>
            <div className="flex gap-2.5">
              <button type="button" disabled={!dirty || busy} onClick={() => { setF(saved); setMsg(null); }} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#FAF7F4] px-4 py-2 text-sm font-semibold text-[#1C1210] hover:bg-white disabled:opacity-40"><RotateCcw size={15} /> Undo</button>
              <button type="submit" disabled={!dirty || busy} className="inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-2 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-brand-darkRed disabled:opacity-50">
                {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check size={16} />} Save
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}