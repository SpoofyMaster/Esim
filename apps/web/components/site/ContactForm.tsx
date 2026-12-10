"use client";
import { useEffect, useRef, useState } from "react";
import { SHOP_URL } from "@/lib/shop";
import type { Dict } from "@/lib/i18n/dict/en";

type T = Dict["support"];
const ENDPOINT = `${SHOP_URL}/wp-json/bleusim/v1/web/contact`;
const MAX_BYTES = 5 * 1024 * 1024;
const EXT = ["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp"];
const SUBJECTS = ["order", "install", "topup", "refund", "account", "other"] as const;
type Field = "name" | "email" | "subject" | "message" | "file";

const field = "w-full rounded-xl border bg-white px-4 py-3 text-ice-900 placeholder:text-ice-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";
const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

/** bleusim.com/support contact form: sends to the shop (BleuSIM_Contact), which emails the support inbox. */
export function ContactForm({ t, lang }: { t: T; lang: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [sentTo, setSentTo] = useState("");
  const [serverMsg, setServerMsg] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (f: File | null | undefined) => {
    if (!f) return;
    const ext = (f.name.split(".").pop() ?? "").toLowerCase();
    if (!EXT.includes(ext)) return setErrors((e) => ({ ...e, file: t.errFileType }));
    if (f.size > MAX_BYTES) return setErrors((e) => ({ ...e, file: t.errFileSize }));
    setErrors((e) => ({ ...e, file: undefined }));
    setFile(f);
  };

  // Paste a screenshot anywhere on the form (Ctrl/Cmd + V).
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.kind === "file" && i.type.startsWith("image/"));
      const f = item?.getAsFile();
      if (!f) return;
      e.preventDefault();
      const ext = f.type === "image/jpeg" ? "jpg" : f.type === "image/webp" ? "webp" : "png";
      pick(new File([f], `screenshot.${ext}`, { type: f.type }));
    };
    form.addEventListener("paste", onPaste);
    return () => form.removeEventListener("paste", onPaste);
  });

  const validate = (fd: FormData) => {
    const e: Partial<Record<Field, string>> = {};
    if (!String(fd.get("name") ?? "").trim()) e.name = t.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fd.get("email") ?? "").trim())) e.email = t.errEmail;
    if (!SUBJECTS.includes(String(fd.get("subject")) as (typeof SUBJECTS)[number])) e.subject = t.errSubject;
    if (String(fd.get("message") ?? "").trim().length < 10) e.message = t.errMessage;
    if (errors.file) e.file = errors.file;
    return e;
  };

  const submit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const e = validate(fd);
    setErrors(e);
    if (Object.keys(e).some((k) => e[k as Field])) {
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    fd.delete("file");
    if (file) fd.append("file", file, file.name);
    fd.set("lang", lang);
    setState("sending");
    setServerMsg("");
    try {
      const res = await fetch(ENDPOINT, { method: "POST", body: fd });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setServerMsg(res.status === 429 || res.status === 400 ? body.message ?? "" : "");
        setState("failed");
        return;
      }
      setSentTo(String(fd.get("email")));
      setState("sent");
      form.reset();
      setFile(null);
    } catch {
      setState("failed");
    }
  };

  if (state === "sent") {
    return (
      <div role="status" className="rounded-3xl border border-ice-200 bg-white p-8 text-center">
        <div aria-hidden className="mx-auto flex size-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <p className="mt-5 text-lg font-medium text-ice-900">{t.sent.replace("{email}", sentTo)}</p>
        <button type="button" onClick={() => setState("idle")} className="mt-6 rounded-full border border-ice-300 px-5 py-2.5 font-medium text-ice-900 transition hover:bg-ice-50">{t.sendAnother}</button>
      </div>
    );
  }

  const err = (k: Field) => errors[k] && <p id={`cf-${k}-err`} className="mt-1.5 text-sm text-red-600">{errors[k]}</p>;
  const aria = (k: Field) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `cf-${k}-err` : undefined });
  const border = (k: Field) => (errors[k] ? "border-red-400" : "border-ice-200");
  const label = (id: string, text: string) => (
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ice-900">{text} <span aria-hidden className="text-red-500">*</span><span className="sr-only">({t.required})</span></label>
  );

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative space-y-5">
      {/* Honeypot: hidden from people, bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div>
        {label("cf-name", t.name)}
        <input id="cf-name" name="name" type="text" autoComplete="name" maxLength={100} placeholder={t.namePh} className={`${field} ${border("name")}`} {...aria("name")} />
        {err("name")}
      </div>
      <div>
        {label("cf-email", t.email)}
        <input id="cf-email" name="email" type="email" autoComplete="email" maxLength={200} placeholder={t.emailPh} dir="ltr" className={`${field} ${border("email")}`} {...aria("email")} />
        {err("email")}
      </div>
      <div>
        {label("cf-subject", t.subject)}
        <select id="cf-subject" name="subject" defaultValue="" className={`${field} ${border("subject")} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 viewBox=%220 0 24 24%22 fill=%22none%22><path d=%22m6 9 6 6 6-6%22 stroke=%22%2364748b%22 stroke-width=%222%22 stroke-linecap=%22round%22/></svg>')] bg-[length:20px] bg-[position:right_14px_center] bg-no-repeat pe-11 rtl:bg-[position:left_14px_center]`} {...aria("subject")}>
          <option value="" disabled>{t.subjectPh}</option>
          <option value="order">{t.sOrder}</option>
          <option value="install">{t.sInstall}</option>
          <option value="topup">{t.sTopup}</option>
          <option value="refund">{t.sRefund}</option>
          <option value="account">{t.sAccount}</option>
          <option value="other">{t.sOther}</option>
        </select>
        {err("subject")}
      </div>
      <div>
        {label("cf-message", t.message)}
        <textarea id="cf-message" name="message" rows={6} maxLength={5000} placeholder={t.messagePh} className={`${field} ${border("message")} resize-y`} {...aria("message")} />
        {err("message")}
      </div>
      <div>
        {file ? (
          <div className="flex items-center gap-3 rounded-2xl border border-ice-200 bg-ice-50 px-4 py-3">
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0 text-blue-600"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z M14 3v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-ice-900" dir="ltr">{file.name}</span>
            <span className="text-sm text-ice-600">{fmtSize(file.size)}</span>
            <button type="button" onClick={() => setFile(null)} aria-label={t.removeFile} className="rounded-full p-1.5 text-ice-600 transition hover:bg-ice-200 hover:text-ice-900">
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
        ) : (
          <label
            htmlFor="cf-file"
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
            className={`block cursor-pointer rounded-2xl border-2 border-dashed px-5 py-6 text-center transition focus-within:ring-4 focus-within:ring-blue-500/15 ${drag ? "border-blue-500 bg-blue-50" : errors.file ? "border-red-400 bg-white" : "border-ice-300 bg-ice-50/60 hover:border-blue-400"}`}
          >
            <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" className="mx-auto text-blue-600"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="mt-2 block font-semibold text-ice-900">{t.drop}</span>
            <span className="mt-1 block text-sm text-ice-600">{t.dropHint}</span>
            <span className="mt-1 block text-xs text-ice-500">{t.dropFormats}</span>
            <input ref={inputRef} id="cf-file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} {...aria("file")} />
          </label>
        )}
        {err("file")}
      </div>
      {state === "failed" && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{serverMsg || t.errSend} <a href="mailto:contact@bleusim.com" className="font-semibold underline" dir="ltr">contact@bleusim.com</a></p>}
      <button type="submit" disabled={state === "sending"} className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-4 text-lg font-semibold text-white shadow-[0_12px_30px_-12px_rgba(0,87,255,0.7)] transition hover:bg-blue-700 disabled:opacity-70">
        {state === "sending" ? t.sending : t.send}
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" className="rtl:-scale-x-100"><path d="M4 12 20 4l-6 16-3-7-7-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
      </button>
    </form>
  );
}
