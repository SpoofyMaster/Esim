"use client";
// "Sign up or log in" block: Google, Apple, or a 6-digit code by e-mail (Supabase Auth). When signed in it shows the
// account e-mail and a sign-out link.
import { useEffect, useState } from "react";
import { fmt } from "@/lib/i18n";
import { providers, sendCode, signInWith, signOut, verifyCode, type Who } from "@/lib/auth";
import type { AccountStrings } from "./account-strings";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function AccountBox({ A, who, onChange, mock }: { A: AccountStrings; who: Who | null; onChange: () => void; mock?: boolean }) {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [on, setOn] = useState({ google: false, apple: false, email: true });
  useEffect(() => { providers().then(setOn); }, []);

  if (who) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F4F7FC] px-4 py-3 text-sm">
        <span>{fmt(A.signedAs, { email: who.email })}</span>
        <button type="button" onClick={async () => { await signOut(); onChange(); }} className="font-medium text-[#0047D6] underline">{A.signOut}</button>
      </div>
    );
  }

  const run = async (f: () => Promise<void>, msg = A.error) => {
    setErr(null); setBusy(true);
    try { await f(); } catch { setErr(msg); } finally { setBusy(false); }
  };

  return (
    <section aria-labelledby="acct-h" className="rounded-2xl border border-[#DCE3EE] p-5">
      <h2 id="acct-h" className="text-lg font-semibold">{A.signTitle}</h2>
      <p className="mt-1 text-sm text-[#5B6B86]">{A.signWhy}</p>
      {!mock && (on.google || on.apple) && (
        <div className="mt-4 grid gap-2.5">
          {on.google && <button type="button" disabled={busy} onClick={() => run(() => signInWith("google"))} className="flex h-12 items-center justify-center gap-3 rounded-full border border-[#C9D3E3] bg-white font-medium hover:bg-[#F4F7FC] disabled:opacity-50">
            <GoogleIcon />{A.google}
          </button>}
          {on.apple && <button type="button" disabled={busy} onClick={() => run(() => signInWith("apple"))} className="flex h-12 items-center justify-center gap-3 rounded-full bg-black font-medium text-white hover:bg-[#1d1d1f] disabled:opacity-50">
            <AppleIcon />{A.apple}
          </button>}
        </div>
      )}
      {(on.google || on.apple) && !mock && <p className="mt-4 text-center text-xs uppercase tracking-wide text-[#5B6B86]">{A.orEmail}</p>}
      {step === "email" ? (
        <div className="mt-2 flex gap-2">
          <input type="email" inputMode="email" autoComplete="email" aria-label={A.emailPh} placeholder={A.emailPh} value={email} onChange={(e) => setEmail(e.target.value)}
            className="h-12 min-w-0 flex-1 rounded-xl border border-[#DCE3EE] px-4 outline-none focus:border-[#0047D6] focus:ring-2 focus:ring-[#0047D6]/20" />
          <button type="button" disabled={busy || !EMAIL_RE.test(email.trim())} onClick={() => run(async () => { await sendCode(email.trim()); setStep("code"); })}
            className="h-12 shrink-0 rounded-xl bg-[#0B1B3F] px-4 font-medium text-white disabled:opacity-40">{A.sendCode}</button>
        </div>
      ) : (
        <div className="mt-2">
          <p className="text-sm">{fmt(A.codeSent, { email: email.trim() })}</p>
          <div className="mt-2 flex gap-2">
            <input inputMode="numeric" autoComplete="one-time-code" aria-label={A.code} placeholder={A.code} maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="h-12 min-w-0 flex-1 rounded-xl border border-[#DCE3EE] px-4 text-lg tracking-[0.3em] outline-none focus:border-[#0047D6] focus:ring-2 focus:ring-[#0047D6]/20" />
            <button type="button" disabled={busy || code.length !== 6} onClick={() => run(async () => { await verifyCode(email.trim(), code); onChange(); }, A.badCode)}
              className="h-12 shrink-0 rounded-xl bg-[#0047D6] px-5 font-medium text-white disabled:opacity-40">{A.verify}</button>
          </div>
          <button type="button" onClick={() => { setStep("email"); setCode(""); setErr(null); }} className="mt-2 text-sm text-[#0047D6] underline">{A.otherEmail}</button>
        </div>
      )}
      {err && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-800">{err}</p>}
    </section>
  );
}

const GoogleIcon = () => (
  <svg aria-hidden viewBox="0 0 48 48" className="size-5"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" /></svg>
);
const AppleIcon = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M16.37 12.62c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.72-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.11 8.79.73 1.06 1.6 2.25 2.75 2.2 1.1-.04 1.52-.71 2.85-.71 1.33 0 1.71.71 2.88.69 1.19-.02 1.94-1.08 2.67-2.14.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.32-.89-2.33-3.55ZM14.17 6.17c.61-.74 1.02-1.76.91-2.78-.88.04-1.94.59-2.57 1.32-.56.65-1.06 1.69-.93 2.69.98.08 1.98-.5 2.59-1.23Z" /></svg>
);
