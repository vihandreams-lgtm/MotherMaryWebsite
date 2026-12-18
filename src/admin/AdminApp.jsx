// src/admin/AdminApp.jsx
// The door to the admin area (website address: /admin).
// Not signed in -> sign-in page.   Signed in -> the admin screens.
import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import AdminHome from './AdminHome';
import CollectionManager from './CollectionManager';
import MessagesInbox from './MessagesInbox';
import SiteSettings from './SiteSettings';
import PageEditor from './PageEditor';

export default function AdminApp() {
  const [user, setUser] = useState(undefined); // undefined = still checking, null = signed out

  // Keep the admin area out of search engines
  useEffect(() => {
    document.title = 'Admin | Mother Mary Primary School';
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex,nofollow';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u || null)), []);

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-red" role="status" aria-label="Loading">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
      </div>
    );
  }
  if (!user) return <AdminLogin />;
  return (
    <Routes>
      <Route element={<AdminLayout user={user} />}>
        <Route index element={<AdminHome />} />
        <Route path="c/:name" element={<CollectionManager />} />
        <Route path="messages" element={<MessagesInbox />} />
        <Route path="details" element={<SiteSettings />} />
        <Route path="pages" element={<PageEditor />} />
        <Route path="*" element={<AdminHome />} />
      </Route>
    </Routes>
  );
}