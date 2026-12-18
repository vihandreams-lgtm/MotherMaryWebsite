// src/admin/CollectionManager.jsx
// Sleek studio manager for News, Events, Notices and Term calendar with search and status filters.
import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, onSnapshot, addDoc, setDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Pencil, Trash2, X, Check, ExternalLink, Star, EyeOff, AlertCircle, Search } from 'lucide-react';
import { db } from '../firebase';
import { collections } from './schemas';
import { cdn } from '../lib/cloudinary';
import PhotoUploader from './PhotoUploader';

const label = 'mb-1.5 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]';
const input = 'w-full rounded-xl border border-black/15 bg-[#FAF8F6] px-4 py-3 text-[15px] outline-none transition focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-red-100';

const asDate = (v) => { const d = v?.toDate ? v.toDate() : v ? new Date(v) : null; return d && !isNaN(d) ? d : null; };
const fmtDate = (v) => { const d = asDate(v); return d ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Kampala' }).format(d) : ''; };
const defaultOf = (f) => (typeof f.default === 'function' ? f.default() : f.default !== undefined ? f.default : f.type === 'toggle' ? false : '');
const toInput = (f, v) => (f.type === 'datetime' ? String(v || '').slice(0, 16) : f.type === 'date' ? String(v || '').slice(0, 10) : v);
const fromInput = (f, v) => (f.type === 'datetime' ? (v ? `${v}:00+03:00` : '') : v);

function Toggle({ checked, onChange, children }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center gap-3 rounded-xl border border-black/10 bg-[#FAF8F6] px-4 py-3 text-left text-sm font-semibold transition-colors hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-brand-red' : 'bg-black/20'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} /></span>
      {children}
    </button>
  );
}

function ItemForm({ schema, initial, onClose, onSave }) {
  const [data, setData] = useState(() => {
    const d = {};
    schema.fields.forEach((f) => {
      const v = initial ? initial[f.key] : undefined;
      d[f.key] = v === undefined || v === null ? defaultOf(f) : toInput(f, v);
      if (f.altKey) d[f.altKey] = initial?.[f.altKey] || '';
    });
    return d;
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [fail, setFail] = useState('');
  const set = (k, v) => setData((s) => ({ ...s, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    schema.fields.forEach((f) => { if (f.required && !String(data[f.key] ?? '').trim()) er[f.key] = 'Please fill this in.'; });
    setErrors(er);
    if (Object.keys(er).length) { document.getElementById(`f-${Object.keys(er)[0]}`)?.focus(); return; }
    const payload = {};
    schema.fields.forEach((f) => {
      let v = data[f.key];
      if (typeof v === 'string') v = v.trim();
      payload[f.key] = fromInput(f, v);
      if (f.altKey) payload[f.altKey] = (data[f.altKey] || '').trim();
    });
    setSaving(true); setFail('');
    try { await onSave(payload); }
    catch (err) { setFail(err.code === 'permission-denied' ? 'The database refused this. Please sign out, sign in again, and make sure you use the admin account.' : 'Could not save. Please check your internet and try again.'); setSaving(false); }
  };

  const field = (f) => {
    const v = data[f.key] ?? '';
    const id = `f-${f.key}`;
    if (f.type === 'photo') return <PhotoUploader key={f.key} compact label={f.label} value={v} alt={data[f.altKey] || ''} onChange={(x) => set(f.key, x)} onAltChange={f.altKey ? (x) => set(f.altKey, x) : undefined} aspect={f.aspect} />;
    if (f.type === 'toggle') return <Toggle key={f.key} checked={!!v} onChange={(x) => set(f.key, x)}>{f.label}</Toggle>;
    return (
      <div key={f.key}>
        <label htmlFor={id} className={label}><span>{f.label}{f.required && <span className="text-brand-red"> *</span>}</span>{f.max && <span className="font-medium normal-case tracking-normal">{String(v).length}/{f.max}</span>}</label>
        {f.type === 'textarea' && <textarea id={id} rows={f.rows || 3} maxLength={f.max} value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
        {f.type === 'text' && <><input id={id} list={f.suggestions ? `dl-${f.key}` : undefined} maxLength={f.max} value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />{f.suggestions && <datalist id={`dl-${f.key}`}>{f.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}</>}
        {f.type === 'date' && <input id={id} type="date" value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
        {f.type === 'datetime' && <input id={id} type="datetime-local" value={v} onChange={(e) => set(f.key, e.target.value)} className={input} />}
        {f.type === 'select' && <select id={id} value={v} onChange={(e) => set(f.key, e.target.value)} className={input}>{f.options.map(([val, text]) => <option key={val} value={val}>{text}</option>)}</select>}
        {f.help && <p className="mt-1 text-xs text-[#5B4A46]">{f.help}</p>}
        {errors[f.key] && <p role="alert" className="mt-1 text-xs font-semibold text-brand-red">{errors[f.key]}</p>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <form onSubmit={submit} noValidate onClick={(e) => e.stopPropagation()} className="adm-slide flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/[0.08] bg-[#FAF7F5] px-6 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-red">{schema.label}</p>
            <h2 className="disp text-xl font-semibold text-[#1C1210]">{initial ? `Edit ${schema.singular}` : `New ${schema.singular}`}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-[#5B4A46] hover:border-brand-red hover:text-brand-red"><X size={18} /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">{schema.fields.map(field)}</div>
        <div className="border-t border-black/[0.08] bg-[#FAF7F5] px-6 py-4">
          {fail && <p role="alert" className="mb-3 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-brand-red"><AlertCircle size={16} className="mt-0.5 shrink-0" />{fail}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#5B4A46] hover:bg-black/5">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-brand-darkRed disabled:opacity-60">{saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check size={16} />} Save</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CollectionManager() {
  const { name } = useParams();
  const schema = collections[name];
  const [items, setItems] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!schema) return undefined;
    setItems(null); setEditing(null); setLoadError(''); setSearch(''); setFilter('all');
    return onSnapshot(collection(db, name), (s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setLoadError('Could not load this list. Please check your internet and sign in again.'));
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); }, [toast]);

  const sorted = useMemo(() => {
    if (!items || !schema) return [];
    const k = schema.dateKey;
    return [...items].sort((a, b) => (schema.newestFirst ? -1 : 1) * String(a[k] || '').localeCompare(String(b[k] || '')));
  }, [items, schema]);

  const liveCount = sorted.filter((i) => i.published !== false).length;
  const hiddenCount = sorted.filter((i) => i.published === false).length;

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((it) => {
      if (filter === 'live' && it.published === false) return false;
      if (filter === 'hidden' && it.published !== false) return false;
      if (!q) return true;
      return `${it[schema.titleKey] || ''} ${it.category || ''} ${it.location || ''} ${it.summary || ''}`.toLowerCase().includes(q);
    });
  }, [sorted, filter, search, schema]);

  if (!schema) return <p className="text-[#5B4A46]">That section does not exist. <Link to="/admin" className="font-semibold text-brand-red underline">Back to the dashboard</Link></p>;

  const save = async (payload) => {
    const body = { ...payload, updatedAt: serverTimestamp() };
    if (editing.item) await setDoc(doc(db, name, editing.item.id), body);
    else await addDoc(collection(db, name), body);
    setEditing(null);
    setToast(payload.published === false ? 'Saved as hidden. Visitors cannot see it yet.' : 'Saved. It is now on the website.');
  };
  const remove = async () => {
    try { await deleteDoc(doc(db, name, removing.id)); setToast('Deleted.'); } catch { setToast('Could not delete. Please try again.'); }
    setRemoving(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="disp text-3xl font-semibold text-[#1C1210]">{schema.label}</h1>
          <p className="mt-1 max-w-xl text-sm text-[#5B4A46]">{schema.intro}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to={schema.page} target="_blank" className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1210] shadow-xs transition-colors hover:border-brand-red hover:text-brand-red"><ExternalLink size={15} /> View page</Link>
          <button onClick={() => setEditing({})} className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition-colors hover:bg-brand-darkRed"><Plus size={17} /> Add {schema.singular}</button>
        </div>
      </div>

      {/* Filter & search bar */}
      {items && items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-2.5 shadow-xs">
          <div role="tablist" aria-label="Filter items" className="inline-flex rounded-xl bg-[#F5F0EC] p-1">
            {[['all', `All (${sorted.length})`], ['live', `Published (${liveCount})`], ['hidden', `Hidden (${hiddenCount})`]].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${filter === k ? 'bg-brand-red text-white shadow-xs' : 'text-[#5B4A46] hover:text-[#1C1210]'}`}>{l}</button>
            ))}
          </div>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Search {schema.label}</span>
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5B4A46]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${schema.label.toLowerCase()}...`} className="w-full rounded-xl border border-black/10 bg-[#FAF8F6] py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-red-100" />
          </label>
        </div>
      )}

      {loadError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-brand-red">{loadError}</p>}
      {items === null && !loadError && <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-red/20 border-t-brand-red" /></div>}

      {items && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black/20 bg-white px-6 py-12 text-center shadow-xs">
          <p className="disp text-xl font-semibold">Nothing here yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5B4A46]">The website is showing sample {schema.label.toLowerCase()} for now. Add your first {schema.singular} to replace them.</p>
          <button onClick={() => setEditing({})} className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-md"><Plus size={16} /> Add your first {schema.singular}</button>
        </div>
      )}

      {items && items.length > 0 && shown.length === 0 && (
        <div className="rounded-2xl border border-black/[0.06] bg-white px-6 py-10 text-center text-sm text-[#5B4A46]">
          No {schema.label.toLowerCase()} match your filter or search.
        </div>
      )}

      {shown.length > 0 && (
        <ul className="space-y-3">
          {shown.map((it) => (
            <li key={it.id} className="group flex items-center gap-4 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_2px_10px_rgba(28,18,16,0.03)] transition-all hover:border-brand-red/25 hover:shadow-md">
              {it.image && <img src={cdn(it.image, 240)} alt="" className="hidden h-14 w-20 shrink-0 rounded-xl object-cover sm:block" />}
              <div className="min-w-0 flex-1">
                <p className="disp truncate text-[17px] font-semibold text-[#1C1210]">{it[schema.titleKey] || 'Untitled'}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5B4A46]">
                  <span className="font-medium">{fmtDate(it[schema.dateKey])}</span>
                  {it.category && <span className="rounded-full bg-[#FDF4F3] px-2.5 py-0.5 font-semibold text-brand-red">{it.category}</span>}
                  {it.featured && <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 font-bold text-[#1C1210]"><Star size={11} /> Featured</span>}
                  {it.urgent && <span className="rounded-full bg-brand-red px-2.5 py-0.5 font-bold text-white">Urgent</span>}
                  {it.published === false
                    ? <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 font-semibold text-[#5B4A46]"><EyeOff size={11} /> Hidden</span>
                    : <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live</span>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button onClick={() => setEditing({ item: it })} className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAF8F6] px-4 py-2 text-xs font-semibold text-[#1C1210] transition-colors hover:border-brand-red hover:bg-brand-red hover:text-white"><Pencil size={13} /> <span className="hidden sm:inline">Edit</span></button>
                <button onClick={() => setRemoving(it)} aria-label="Delete" className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-[#FAF8F6] text-[#5B4A46] transition-colors hover:border-brand-red hover:bg-red-50 hover:text-brand-red"><Trash2 size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && <ItemForm schema={schema} initial={editing.item} onClose={() => setEditing(null)} onSave={save} />}

      {removing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setRemoving(null)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="disp text-xl font-semibold">Delete this {schema.singular}?</h2>
            <p className="mt-2 text-sm text-[#5B4A46]">“{String(removing[schema.titleKey] || 'Untitled').slice(0, 80)}” will be removed permanently. To hide it instead, edit it and switch off “Show on the website”.</p>
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setRemoving(null)} className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-black/5">Keep it</button>
              <button onClick={remove} className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-darkRed">Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div role="status" className="adm-slide fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#180C0B] px-5 py-3 text-sm font-semibold text-white shadow-2xl"><span className="mr-2 text-amber-300">✓</span>{toast}</div>}
    </div>
  );
}