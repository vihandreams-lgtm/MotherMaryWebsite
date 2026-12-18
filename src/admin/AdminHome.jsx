// src/admin/AdminHome.jsx
// Sleek anti-glare dashboard with soft parchment cards (#F2EAE4) and crisp edges.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import {
  Newspaper, CalendarDays, Bell, CalendarRange, Inbox, Settings,
  FileText, ArrowRight, ExternalLink, Sparkles
} from 'lucide-react';
import { db } from '../firebase';
import { useSiteInfo } from '../lib/site';
import PhotoUploader from './PhotoUploader';

const shortcuts = [
  { to: '/admin/c/news', icon: Newspaper, title: 'News stories', text: 'Publish school stories with photos and categories.', tag: 'Updates' },
  { to: '/admin/c/events', icon: CalendarDays, title: 'Events', text: 'Add term events and dates for parents’ calendars.', tag: 'Schedule' },
  { to: '/admin/c/notices', icon: Bell, title: 'Notices', text: 'Pin announcements or urgent red alerts.', tag: 'Notice board' },
  { to: '/admin/c/calendar', icon: CalendarRange, title: 'Term calendar', text: 'Opening, mid-term breaks, exams and closing.', tag: 'Timeline' },
  { to: '/admin/pages', icon: FileText, title: 'Page text', text: 'Edit teachers, fees, values, FAQs and page photos.', tag: 'Website CMS' },
  { to: '/admin/details', icon: Settings, title: 'School details', text: 'Logo, motto, phone, WhatsApp, address and hours.', tag: 'Identity' },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function AdminHome() {
  const site = useSiteInfo();
  const [counts, setCounts] = useState({ news: null, events: null, notices: null, unread: null });
  const [testUrl, setTestUrl] = useState('');
  const [testAlt, setTestAlt] = useState('');

  useEffect(() => {
    const u1 = onSnapshot(collection(db, 'news'), (s) => setCounts((c) => ({ ...c, news: s.size })), () => {});
    const u2 = onSnapshot(collection(db, 'events'), (s) => setCounts((c) => ({ ...c, events: s.size })), () => {});
    const u3 = onSnapshot(collection(db, 'notices'), (s) => setCounts((c) => ({ ...c, notices: s.size })), () => {});
    const u4 = onSnapshot(collection(db, 'messages'), (s) => {
      const unread = s.docs.filter((d) => d.data()?.read === false).length;
      setCounts((c) => ({ ...c, unread }));
    }, () => {});
    return () => { u1(); u2(); u3(); u4(); };
  }, []);

  const stats = [
    { label: 'News stories', value: counts.news, to: '/admin/c/news', icon: Newspaper, accent: 'bg-[#EAD0CC] text-brand-red border border-brand-red/25' },
    { label: 'Events', value: counts.events, to: '/admin/c/events', icon: CalendarDays, accent: 'bg-amber-200/70 text-amber-900 border border-amber-400/60' },
    { label: 'Notices', value: counts.notices, to: '/admin/c/notices', icon: Bell, accent: 'bg-rose-200/70 text-rose-900 border border-rose-400/60' },
    { label: 'Unread messages', value: counts.unread, to: '/admin/messages', icon: Inbox, accent: counts.unread > 0 ? 'bg-brand-red text-white border border-brand-red' : 'bg-[#DED1C8] text-[#3B2E2A] border border-black/15' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-3xl border border-black/25 bg-gradient-to-br from-[#1E0B0A] via-[#680A0D] to-brand-red p-7 text-white shadow-xl shadow-black/25 sm:p-9">
        <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl" aria-hidden="true" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              <Sparkles size={12} /> {site.fullName}
            </p>
            <h1 className="disp mt-4 text-3xl font-semibold sm:text-4xl">{greeting()}, welcome back</h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-red-100/90 sm:text-[15px]">
              Everything you publish or save here updates the live website automatically within a few seconds.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/admin/messages" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/40">
              <Inbox size={15} /> Open inbox {counts.unread > 0 ? `(${counts.unread})` : ''}
            </Link>
            <Link to="/" target="_blank" className="inline-flex items-center gap-2 rounded-full bg-[#F2EAE4] px-5 py-2.5 text-sm font-bold text-brand-red shadow-lg transition-colors hover:bg-white">
              <ExternalLink size={15} /> View website
            </Link>
          </div>
        </div>
      </section>

      {/* Live KPI strip */}
      <section aria-label="Site overview">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, to, icon: Icon, accent }) => (
            <Link
              key={label}
              to={to}
              className="group rounded-2xl border border-black/20 bg-[#F2EAE4] p-5 shadow-[0_4px_14px_rgba(24,12,11,0.10)] transition-all hover:-translate-y-0.5 hover:border-brand-red hover:bg-[#F7F1EC] hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
                  <Icon size={18} />
                </span>
                <ArrowRight size={15} className="text-[#5B4A46]/70 transition-all group-hover:translate-x-1 group-hover:text-brand-red" />
              </div>
              <p className="disp mt-4 text-3xl font-semibold tabular-nums text-[#1C1210]">
                {value === null ? '—' : value}
              </p>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-[0.14em] text-[#4A3B37]">{label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Studio sections */}
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="disp text-xl font-semibold text-[#1C1210]">Manage your website</h2>
          <span className="rounded-full border border-black/20 bg-[#E2D6CE] px-3 py-1 text-xs font-semibold text-[#3B2E2A]">{shortcuts.length} modules</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(({ to, icon: Icon, title, text, tag }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-black/20 bg-[#F2EAE4] p-6 shadow-[0_4px_14px_rgba(24,12,11,0.10)] transition-all hover:-translate-y-1 hover:border-brand-red hover:bg-[#F7F1EC] hover:shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-red/25 bg-[#EAD0CC] text-brand-red transition-colors group-hover:bg-brand-red group-hover:text-white">
                    <Icon size={19} />
                  </span>
                  <span className="rounded-full border border-black/15 bg-[#E2D6CE] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#3B2E2A]">
                    {tag}
                  </span>
                </div>
                <h3 className="disp mt-4 text-lg font-semibold text-[#1C1210]">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4A3B37]">{text}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-red transition-all group-hover:gap-3">
                Open <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact photo upload sandbox */}
      <section className="overflow-hidden rounded-2xl border border-black/20 bg-[#F2EAE4] shadow-[0_4px_14px_rgba(24,12,11,0.10)]">
        <div className="border-b border-black/15 bg-[#E5D9D1] px-6 py-4">
          <h2 className="disp text-lg font-semibold text-[#1C1210]">Quick photo tool</h2>
          <p className="text-xs text-[#4A3B37]">Test an upload or grab a fast Cloudinary image link (nothing here changes the live site).</p>
        </div>
        <div className="grid gap-6 p-6 md:grid-cols-2 md:items-center">
          <PhotoUploader compact value={testUrl} alt={testAlt} onChange={setTestUrl} onAltChange={setTestAlt} label="Test photo" />
          <div className="rounded-xl border border-black/15 bg-[#E2D6CE] p-4 text-sm">
            <b className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A3B37]">Generated image URL</b>
            {testUrl
              ? <p className="mt-2 break-all text-xs leading-relaxed text-[#1C1210]">{testUrl}</p>
              : <p className="mt-2 text-xs text-[#4A3B37]">Upload a photo on the left and its fast web address will appear here.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}