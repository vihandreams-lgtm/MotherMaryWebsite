// src/admin/AdminLogin.jsx
// Sleek dark-crimson studio sign-in screen.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react';
import { auth } from '../firebase';
import { useSiteInfo } from '../lib/site';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.adm{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.adm .disp{font-family:'Fraunces',Georgia,serif;letter-spacing:-0.02em}
`;
const inputCls = 'w-full rounded-xl border border-black/15 bg-[#FAF8F6] px-4 py-3 text-[15px] outline-none transition focus:border-brand-red focus:bg-white focus:ring-4 focus:ring-red-100';

const friendly = (code) => ({
  'auth/invalid-credential': 'That email or password is not correct.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been switched off.',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Please check it and try again.',
}[code] || 'Something went wrong. Please try again.');

export default function AdminLogin() {
  const site = useSiteInfo();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setNote('');
    if (!email.trim() || !password) { setError('Please enter your email and password.'); return; }
    setBusy(true);
    try { await signInWithEmailAndPassword(auth, email.trim(), password); }
    catch (err) { setError(friendly(err.code)); setBusy(false); }
  };

  const forgot = async () => {
    setError(''); setNote('');
    if (!email.trim()) { setError('Type your email above first, then press "Forgot password?".'); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); } catch { /* never reveal whether an account exists */ }
    setNote('If that email belongs to the admin account, a reset link is on its way. Check your inbox and spam folder.');
  };

  return (
    <main className="adm relative flex min-h-screen items-center justify-center overflow-hidden bg-[#180C0B] px-4 py-10">
      <style>{css}</style>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(163,0,0,0.45),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(228,191,106,0.12),transparent_50%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" aria-hidden="true" />

      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors hover:text-amber-300">
          <ArrowLeft size={16} /> Back to {site.schoolName}
        </Link>

        <form onSubmit={submit} noValidate className="overflow-hidden rounded-3xl bg-white shadow-[0_28px_80px_rgba(0,0,0,0.55)]">
          <div className="border-b border-black/[0.06] bg-gradient-to-r from-[#FDF4F3] to-white px-7 py-6 sm:px-9">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md ring-1 ring-black/5">
                <img src={site.logoUrl} alt="" className="h-full w-full object-contain" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-red">Admin Studio</span>
                <h1 className="disp mt-1 text-2xl font-semibold leading-tight text-[#1C1210]">Sign in</h1>
                <p className="text-xs text-[#5B4A46]">{site.fullName}</p>
              </div>
            </div>
          </div>

          <div className="p-7 sm:p-9">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Email</span>
              <input className={inputCls} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B4A46]">Password</span>
              <span className="relative block">
                <input className={`${inputCls} pr-12`} type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#5B4A46] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </span>
            </label>

            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-brand-red">{error}</p>}
            {note && <p role="status" className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-[#5B4A46]">{note}</p>}

            <button type="submit" disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-900/25 transition-all hover:bg-brand-darkRed focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300 disabled:opacity-60">
              {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <LogIn size={17} />} {busy ? 'Signing in' : 'Sign in to Studio'}
            </button>
            <button type="button" onClick={forgot} className="mt-4 w-full text-center text-sm font-semibold text-brand-red underline-offset-4 hover:underline">Forgot password?</button>
          </div>
        </form>
      </div>
    </main>
  );
}