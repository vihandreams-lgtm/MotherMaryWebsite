// src/admin/AdminLayout.jsx
// Sleek studio shell: dark espresso-crimson sidebar, matte dimmed canvas (#C8B8AE), and glass top bar.
import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import {
  LogOut, LayoutDashboard, Newspaper, CalendarDays, Bell, CalendarRange,
  Inbox, Settings, FileText, ExternalLink, Menu, X, Plus
} from 'lucide-react';
import { auth, db } from '../firebase';
import { useSiteInfo } from '../lib/site';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.adm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.adm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
@keyframes adm-slide{from{transform:translateX(28px);opacity:0}to{transform:none;opacity:1}}
.adm-slide{animation:adm-slide .28s cubic-bezier(.22,1,.36,1) both}
@media (prefers-reduced-motion:reduce){.adm-slide{animation:none}}
`;

const groups = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    ],
  },
  {
    title: 'Publish',
    items: [
      { to: '/admin/c/news', label: 'News stories', icon: Newspaper },
      { to: '/admin/c/events', label: 'Events', icon: CalendarDays },
      { to: '/admin/c/notices', label: 'Notices', icon: Bell },
      { to: '/admin/c/calendar', label: 'Term calendar', icon: CalendarRange },
    ],
  },
  {
    title: 'School & Pages',
    items: [
      { to: '/admin/messages', label: 'Messages', icon: Inbox, badge: true },
      { to: '/admin/pages', label: 'Page text', icon: FileText },
      { to: '/admin/details', label: 'School details', icon: Settings },
    ],
  },
];

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/c/news': 'News stories',
  '/admin/c/events': 'Events',
  '/admin/c/notices': 'Notices',
  '/admin/c/calendar': 'Term calendar',
  '/admin/messages': 'Messages inbox',
  '/admin/pages': 'Page text',
  '/admin/details': 'School details',
};

export default function AdminLayout({ user }) {
  const site = useSiteInfo();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => onSnapshot(query(collection(db, 'messages'), where('read', '==', false)), (s) => setUnread(s.size), () => {}), []);
  useEffect(() => { setDrawer(false); }, [pathname]);
  useEffect(() => {
    if (!drawer) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const currentTitle = pageTitles[pathname] || 'Control Panel';
  const initials = String(user?.email || 'AD').slice(0, 2).toUpperCase();

  const linkCls = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all ${
      isActive
        ? 'bg-brand-red text-white shadow-lg shadow-brand-red/30 font-semibold'
        : 'text-white/80 hover:bg-white/[0.09] hover:text-white'
    }`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#180C0B] text-white">
      <div className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-5">
        <Link to="/admin" className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2EAE4] p-1 shadow-md">
            <img src={site.logoUrl} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="flex items-center gap-2">
              <b className="disp truncate text-base text-white">{site.schoolName}</b>
              <span className="rounded-md bg-amber-300/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">Studio</span>
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-white/75">{site.schoolType || 'School Admin'}</span>
          </div>
        </Link>
        <button onClick={() => setDrawer(false)} aria-label="Close menu" className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white lg:hidden">
          <X size={18} />
        </button>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200/75">{g.title}</p>
            <div className="space-y-1">
              {g.items.map(({ to, label, icon: Icon, end, badge }) => (
                <NavLink key={to} to={to} end={end} className={linkCls}>
                  <Icon size={17} className="shrink-0 opacity-90" />
                  <span className="truncate">{label}</span>
                  {badge && unread > 0 && (
                    <span className="ml-auto rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#180C0B]" aria-label={`${unread} unread`}>
                      {unread}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/15 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.08] p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-red text-xs font-bold text-white ring-2 ring-white/20">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">Administrator</p>
            <p className="truncate text-[11px] text-white/75">{user.email}</p>
          </div>
          <button
            onClick={() => signOut(auth)}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-brand-red hover:text-white"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="adm min-h-screen bg-[#C8B8AE] text-[#1C1210]">
      <style>{css}</style>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 shadow-2xl shadow-black/30 lg:block">
        <SidebarContent />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setDrawer(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-black/20 bg-[#D7CAC1]/95 shadow-sm backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDrawer(true)}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/20 bg-[#F2EAE4] text-[#1C1210] shadow-xs hover:border-brand-red hover:text-brand-red lg:hidden"
              >
                <Menu size={19} />
              </button>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5B4A46]">Admin Studio</p>
                <h2 className="disp text-lg font-semibold leading-tight text-[#1C1210]">{currentTitle}</h2>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/admin/c/news"
                className="hidden items-center gap-1.5 rounded-full bg-brand-red px-4 py-2 text-xs font-bold text-white shadow-md shadow-brand-red/25 transition-all hover:bg-brand-darkRed sm:inline-flex"
              >
                <Plus size={14} /> New story
              </Link>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/20 bg-[#F2EAE4] px-4 py-2 text-xs font-semibold text-[#1C1210] shadow-xs transition-colors hover:border-brand-red hover:text-brand-red"
              >
                <ExternalLink size={13} /> View site
              </a>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}