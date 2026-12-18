// src/lib/content.js
// How every page reads its content.
//
//   useContent('news', sampleItems)     a LIST of items (news, events, notices, calendar ...)
//   useSite(defaults)                   the school's details (phone, email, address, hours ...)
//   usePage('about', defaults)          the words and photos of one page
//
// Rules that keep the design safe:
//  * The defaults (today's mock-up content) are shown straight away and whenever something is missing.
//  * A saved value only replaces a default if it is not empty, so a blank box can never leave a hole in the page.
//  * Lists (values, steps, leaders ...) are replaced as a whole, so adding or removing items just works.
//  * The last good content is remembered on the visitor's device, so the page never flashes the old text.
//
// Needs src/firebase.js to export:  db  (Firestore).
import { useEffect, useState } from 'react';

// While you are still designing, an EMPTY collection shows the sample content. Set to false when you launch.
const SHOW_SAMPLES_WHEN_EMPTY = true;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v) && typeof v.toDate !== 'function';
export function deepMerge(base, over) {
  if (over === undefined || over === null || over === '') return base;
  if (isObj(base) && isObj(over)) {
    const out = { ...base };
    Object.keys(over).forEach((k) => { out[k] = deepMerge(base[k], over[k]); });
    return out;
  }
  return over;
}
const readCache = (k) => { try { return JSON.parse(localStorage.getItem(`mm:${k}`)); } catch { return null; } };
const writeCache = (k, v) => { try { localStorage.setItem(`mm:${k}`, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

async function firestore() {
  const [mod, fs] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
  if (!mod.db) throw new Error('src/firebase.js does not export "db"');
  return { db: mod.db, fs };
}

// ---- a list of items ----
export function useContent(name, fallback = []) {
  const [state, setState] = useState({ items: fallback, loading: true, fromSample: true });
  useEffect(() => {
    let dead = false, off = () => {};
    (async () => {
      try {
        const { db, fs } = await firestore();
        off = fs.onSnapshot(fs.collection(db, name), (snap) => {
          if (dead) return;
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (items.length === 0 && SHOW_SAMPLES_WHEN_EMPTY) setState({ items: fallback, loading: false, fromSample: true });
          else setState({ items, loading: false, fromSample: false });
        }, () => !dead && setState((s) => ({ ...s, loading: false })));
      } catch (err) {
        console.info(`[content] showing sample "${name}" content:`, err.message);
        if (!dead) setState((s) => ({ ...s, loading: false }));
      }
    })();
    return () => { dead = true; off(); };
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

// ---- one document (the school's details, or one page's content) ----
function useDocument(path, defaults) {
  const [data, setData] = useState(() => deepMerge(defaults, readCache(path)));
  useEffect(() => {
    let dead = false, off = () => {};
    (async () => {
      try {
        const { db, fs } = await firestore();
        off = fs.onSnapshot(fs.doc(db, ...path.split('/')), (snap) => {
          if (dead || !snap.exists()) return;
          writeCache(path, snap.data());
          setData(deepMerge(defaults, snap.data()));
        }, () => {});
      } catch (err) { console.info(`[content] using built-in "${path}" content:`, err.message); }
    })();
    return () => { dead = true; off(); };
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}
export const useSite = (defaults) => useDocument('settings/site', defaults);
export const usePage = (name, defaults) => useDocument(`pages/${name}`, defaults);