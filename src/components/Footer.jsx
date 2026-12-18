import { MapPin, Mail, Phone } from 'lucide-react';
import { useSiteInfo } from '../lib/site';

const css = `
.mm-foot{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.mm-foot .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
`;

export default function Footer() {
  const site = useSiteInfo();
  const contacts = [
    { icon: MapPin, label: 'Address', text: site.address, sub: site.poBox, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`, external: true },
    { icon: Mail, label: 'Email', text: site.email, href: `mailto:${site.email}` },
    { icon: Phone, label: 'Phone', text: site.phone, href: `tel:${site.phoneTel}` },
  ];
  return (
    <footer className="mm-foot bg-white text-[#1C1210] border-t-4 border-brand-red">
      <style>{css}</style>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-12">

        <div className="flex items-center gap-3 shrink-0">
          <img src={site.logoUrl} alt={`${site.fullName} logo`} className="h-11 w-11 object-contain" />
          <span className="disp text-lg font-semibold text-brand-red leading-tight">
            {site.schoolName}
            {site.schoolType ? <><br />{site.schoolType}</> : null}
          </span>
        </div>

        <ul className="flex-1 grid sm:grid-cols-3 gap-5 lg:gap-8 lg:border-l lg:border-black/10 lg:pl-12">
          {contacts.map(({ icon: Icon, label, text, sub, href, external }) => (
            <li key={label}>
              <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="group flex items-start gap-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 rounded-lg">
                <span className="shrink-0 w-9 h-9 rounded-full bg-red-50 group-hover:bg-brand-red flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4 text-brand-red group-hover:text-white transition-colors" />
                </span>
                <span className="text-sm leading-snug min-w-0">
                  <b className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">{label}</b>
                  <span className="block break-words transition-colors group-hover:text-brand-red">{text}</span>
                  {sub && <span className="mt-0.5 block break-words text-[#5B4A46]">{sub}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-black/10 py-3 text-center text-xs text-[#5B4A46]">© {new Date().getFullYear()} {site.fullName}. All rights reserved.</p>
    </footer>
  );
}