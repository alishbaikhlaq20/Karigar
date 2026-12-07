import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const translations = {
  en: {
    title: "Edit rules (administrators)",
    subtitle: "Update tax rules and government links when the law or a website changes. You need the admin key set on the server (TAXREADY_ADMIN_KEY).",
    key: "Admin key",
    load: "Load rules",
    taxRules: "Tax rules",
    links: "Government links",
    verification: "How well checked",
    sourceUrl: "Source link",
    sourceNote: "Note about the source",
    lastVerified: "Date checked",
    payload: "Rule content (JSON)",
    url: "Link (URL)",
    verified: "Verified",
    save: "Save",
    saved: "Saved.",
    forbidden: "The admin key is wrong, or editing is switched off on the server.",
    badJson: "The rule content is not valid JSON.",
    failed: "Could not save. Check the values and try again.",
    warn: "Changing a rule's numbers marks it as not verified until you set it again.",
    back: "Back",
  },
  ur: {
    title: "اصول میں تبدیلی (ایڈمن)",
    subtitle: "جب قانون یا ویب سائٹ بدلے تو ٹیکس کے اصول اور سرکاری لنک اپ ڈیٹ کریں۔ سرور پر ایڈمن کی (TAXREADY_ADMIN_KEY) مقرر ہونی چاہیے۔",
    key: "ایڈمن کی",
    load: "اصول لوڈ کریں",
    taxRules: "ٹیکس کے اصول",
    links: "سرکاری لنک",
    verification: "تصدیق کا درجہ",
    sourceUrl: "ماخذ کا لنک",
    sourceNote: "ماخذ کے بارے میں نوٹ",
    lastVerified: "تصدیق کی تاریخ",
    payload: "اصول کا مواد (JSON)",
    url: "لنک (URL)",
    verified: "تصدیق شدہ",
    save: "محفوظ کریں",
    saved: "محفوظ ہو گیا۔",
    forbidden: "ایڈمن کی غلط ہے، یا سرور پر تبدیلی بند ہے۔",
    badJson: "اصول کا مواد درست JSON نہیں۔",
    failed: "محفوظ نہیں ہو سکا۔ اقدار دیکھ کر دوبارہ کوشش کریں۔",
    warn: "کسی اصول کے اعداد بدلنے پر وہ غیر تصدیق شدہ ہو جاتا ہے جب تک آپ دوبارہ مقرر نہ کریں۔",
    back: "واپس",
  },
};

export default function TaxRulesAdmin({ onNavigate }) {
  const { language, isUrdu } = useLanguage();
  const t = translations[language] || translations.en;

  const [adminKey, setAdminKey] = useState("");
  const [taxRules, setTaxRules] = useState([]);
  const [links, setLinks] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState({});

  async function load(keepMessage = false) {
    setError("");
    if (keepMessage !== true) setMessage("");
    try {
      const [a, b] = await Promise.all([
        fetch(`${API_BASE_URL}/tax/rules`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/guidance/rules`).then((r) => r.json()),
      ]);
      setTaxRules(a.rules || []);
      setLinks(b.rules || []);
      const d = {};
      (a.rules || []).forEach((r) => {
        d[`tax:${r.key}`] = {
          verification: r.verification,
          source_url: r.source_url || "",
          source_note: r.source_note || "",
          last_verified: r.last_verified || "",
          payload: JSON.stringify(r.payload, null, 2),
        };
      });
      (b.rules || []).forEach((r) => {
        d[`link:${r.key}`] = {
          url: r.url,
          source_url: r.source_url || "",
          last_verified: r.last_verified || "",
          verified: !!r.verified,
        };
      });
      setDrafts(d);
    } catch {
      setError(t.failed);
    }
  }

  function setField(id, field, value) {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [field]: value } }));
  }

  async function save(kind, key) {
    setError("");
    setMessage("");
    const id = `${kind}:${key}`;
    const d = drafts[id];
    let body;
    if (kind === "tax") {
      let payload;
      try {
        payload = JSON.parse(d.payload);
      } catch {
        setError(t.badJson);
        return;
      }
      body = {
        payload,
        verification: d.verification,
        source_url: d.source_url || null,
        source_note: d.source_note || null,
        last_verified: d.last_verified || null,
      };
    } else {
      body = {
        url: d.url,
        source_url: d.source_url || null,
        verified: d.verified,
        last_verified: d.last_verified || null,
      };
    }
    try {
      const res = await fetch(`${API_BASE_URL}${kind === "tax" ? "/tax/rules/" : "/guidance/rules/"}${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Admin-Key": adminKey },
        body: JSON.stringify(body),
      });
      if (res.status === 403) throw new Error("forbidden");
      if (!res.ok) throw new Error("failed");
      setMessage(`${t.saved} (${key})`);
      load(true);
    } catch (e) {
      setError(e.message === "forbidden" ? t.forbidden : t.failed);
    }
  }

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className="mx-auto max-w-3xl space-y-5 p-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <ShieldCheck size={24} /> {t.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t.subtitle}</p>
        <p className="mt-1 text-xs text-amber-800">{t.warn}</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="block text-sm font-medium text-slate-700">
          {t.key}
          <input
            type="password"
            autoComplete="off"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className={input}
          />
        </label>
        <button type="button" onClick={() => load()} className="mt-3 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white">
          {t.load}
        </button>
      </section>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}

      {taxRules.length > 0 && <h2 className="text-lg font-bold text-slate-900">{t.taxRules}</h2>}
      {taxRules.map((r) => {
        const d = drafts[`tax:${r.key}`];
        if (!d) return null;
        const id = `tax:${r.key}`;
        return (
          <section key={r.key} data-testid={`admin-${r.key}`} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800">{isUrdu ? r.title_ur : r.title_en}</h3>
            <label className="block text-sm text-slate-700">
              {t.verification}
              <select value={d.verification} onChange={(e) => setField(id, "verification", e.target.value)} className={input}>
                <option value="official">official</option>
                <option value="cross_checked">cross_checked</option>
                <option value="unverified">unverified</option>
              </select>
            </label>
            <label className="block text-sm text-slate-700">
              {t.sourceUrl}
              <input value={d.source_url} onChange={(e) => setField(id, "source_url", e.target.value)} className={input} />
            </label>
            <label className="block text-sm text-slate-700">
              {t.sourceNote}
              <textarea rows={2} value={d.source_note} onChange={(e) => setField(id, "source_note", e.target.value)} className={input} />
            </label>
            <label className="block text-sm text-slate-700">
              {t.lastVerified}
              <input type="date" value={d.last_verified} onChange={(e) => setField(id, "last_verified", e.target.value)} className={input} />
            </label>
            <label className="block text-sm text-slate-700">
              {t.payload}
              <textarea dir="ltr" rows={8} value={d.payload} onChange={(e) => setField(id, "payload", e.target.value)} className={`${input} font-mono text-xs`} />
            </label>
            <button type="button" onClick={() => save("tax", r.key)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
              {t.save}
            </button>
          </section>
        );
      })}

      {links.length > 0 && <h2 className="text-lg font-bold text-slate-900">{t.links}</h2>}
      {links.map((r) => {
        const id = `link:${r.key}`;
        const d = drafts[id];
        if (!d) return null;
        return (
          <section key={r.key} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-800">{r.label}</h3>
            <label className="block text-sm text-slate-700">
              {t.url}
              <input dir="ltr" value={d.url} onChange={(e) => setField(id, "url", e.target.value)} className={input} />
            </label>
            <label className="block text-sm text-slate-700">
              {t.sourceUrl}
              <input dir="ltr" value={d.source_url} onChange={(e) => setField(id, "source_url", e.target.value)} className={input} />
            </label>
            <label className="block text-sm text-slate-700">
              {t.lastVerified}
              <input type="date" value={d.last_verified} onChange={(e) => setField(id, "last_verified", e.target.value)} className={input} />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={d.verified} onChange={(e) => setField(id, "verified", e.target.checked)} />
              {t.verified}
            </label>
            <button type="button" onClick={() => save("link", r.key)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
              {t.save}
            </button>
          </section>
        );
      })}

      {onNavigate && (
        <button type="button" onClick={() => onNavigate("tax-estimate")} className="text-sm text-slate-600 underline">
          {t.back}
        </button>
      )}
    </div>
  );
}
