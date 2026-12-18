// src/lib/site.js
// The school's identity and contact details in ONE place.
// The admin panel (School details) edits these; every page reads them through useSiteInfo().
import { useSite } from './content';

export const siteDefaults = {
  schoolName: 'Mother Mary',
  schoolType: 'Primary School',
  motto: 'Talent Identification A Treasure',
  curriculum: 'Uganda National Curriculum (UNEB)',
  sectionsBadge: 'Day and boarding sections',
  logo: '',
  phone: '0702 299381',
  whatsapp: '0702 299381',
  email: 'mothermaryprimarysch@gmail.com',
  address: 'Buloba Kapeeka, Wakiso, off Mityana Road',
  poBox: 'P.O. Box 115301, Wakiso',
  mapQuery: 'Mother Mary Primary School, Buloba Kapeeka, Wakiso, Uganda',
  directorName: 'Ntume Martin',
  // 0 = Sunday ... 6 = Saturday
  hours: { days: [1, 2, 3, 4, 5], open: '08:00', close: '17:00' },
};

export const digits = (p) => String(p || '').replace(/\D/g, '');
// 0731 056 838 -> 256731056838 (the form WhatsApp links need)
export const intl = (p) => {
  const d = digits(p);
  if (!d) return '';
  if (d.startsWith('256')) return d;
  if (d.startsWith('0')) return `256${d.slice(1)}`;
  return d.length === 9 ? `256${d}` : d;
};

export function useSiteInfo() {
  const s = useSite(siteDefaults);
  return {
    ...s,
    phoneTel: digits(s.phone),
    waNumber: intl(s.whatsapp || s.phone),
    logoUrl: s.logo || '/logo.jpg',
    fullName: [s.schoolName, s.schoolType].filter(Boolean).join(' '),
  };
}

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // the week starts on Monday
// [1,2,3,4,5] -> "Monday to Friday"      [1,2,3,4,5,0] -> "Monday to Friday and Sunday"
export function daysLabel(days = []) {
  const on = WEEK.filter((d) => days.includes(d));
  if (!on.length) return 'Closed all week';
  const groups = [[on[0]]];
  for (let i = 1; i < on.length; i++) {
    if (WEEK.indexOf(on[i]) === WEEK.indexOf(on[i - 1]) + 1) groups[groups.length - 1].push(on[i]);
    else groups.push([on[i]]);
  }
  const parts = groups.map((g) => (g.length >= 3 ? `${DAY[g[0]]} to ${DAY[g[g.length - 1]]}` : g.map((d) => DAY[d]).join(' and ')));
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}