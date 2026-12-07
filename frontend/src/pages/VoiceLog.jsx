import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, CheckCircle2 } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { parseVoiceEntry, EXPENSE_CATEGORIES } from "../utils/voiceParser";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const translations = {
  en: {
    title: "Voice Entry",
    subtitle:
      "Say or type what happened, for example “paanch hazar rupay Ahmed se mile”. Check the result, then save.",
    speakIn: "Speak in",
    urdu: "Urdu",
    english: "English",
    tap: "Tap and speak",
    stop: "Stop",
    listening: "Listening...",
    noSupport:
      "Voice is not supported in this browser. Use Chrome, or type below (you can also use the microphone on your phone keyboard).",
    privacy:
      "Voice is turned into text by your browser's speech service. Only the text is saved in Karigar.",
    orType: "Or type here",
    placeholder: "e.g. پانچ ہزار روپے احمد سے ملے",
    understand: "Understand",
    examples: "Try an example",
    check: "Please check",
    kind: "This is",
    income: "Money received",
    expense: "Expense",
    amount: "Amount (Rs)",
    category: "Category",
    date: "Date",
    note: "Note",
    save: "Save entry",
    saving: "Saving...",
    needType: "I could not tell if this is money received or an expense. Please choose.",
    needAmount: "I could not find an amount. Please type it.",
    saved: "Saved. You can see it in Reports and Dashboard.",
    error: "Could not save. Please try again.",
    relogin: "Please log in again.",
    voiceError: "Could not hear that. Please try again or type it.",
    cats: {
      Materials: "Materials",
      Transport: "Transport",
      Tools: "Tools",
      Utilities: "Utilities",
      Rent: "Rent",
      Mobile: "Mobile",
      Repairs: "Repairs",
      "Helper Wages": "Helper wages",
      Other: "Other",
    },
  },
  ur: {
    title: "آواز سے اندراج",
    subtitle:
      "جو ہوا وہ بولیں یا لکھیں، مثلاً “پانچ ہزار روپے احمد سے ملے”۔ نتیجہ دیکھیں، پھر محفوظ کریں۔",
    speakIn: "بولنے کی زبان",
    urdu: "اردو",
    english: "انگریزی",
    tap: "دبائیں اور بولیں",
    stop: "روکیں",
    listening: "سن رہا ہوں...",
    noSupport:
      "اس براؤزر میں آواز کی سہولت نہیں۔ کروم استعمال کریں، یا نیچے لکھیں (فون کی کی بورڈ کا مائیک بھی چلے گا)۔",
    privacy:
      "آپ کی آواز آپ کے براؤزر کی اسپیچ سروس متن میں بدلتی ہے۔ کاریگر میں صرف متن محفوظ ہوتا ہے۔",
    orType: "یا یہاں لکھیں",
    placeholder: "مثلاً پانچ ہزار روپے احمد سے ملے",
    understand: "سمجھیں",
    examples: "مثال آزمائیں",
    check: "براہ کرم دیکھ لیں",
    kind: "یہ ہے",
    income: "وصول شدہ رقم",
    expense: "خرچ",
    amount: "رقم (روپے)",
    category: "قسم",
    date: "تاریخ",
    note: "نوٹ",
    save: "اندراج محفوظ کریں",
    saving: "محفوظ ہو رہا ہے...",
    needType: "میں سمجھ نہیں سکا کہ یہ رقم ملی ہے یا خرچ ہوا ہے۔ براہ کرم منتخب کریں۔",
    needAmount: "رقم نہیں ملی۔ براہ کرم خود لکھ دیں۔",
    saved: "محفوظ ہو گیا۔ آپ اسے رپورٹس اور ڈیش بورڈ میں دیکھ سکتے ہیں۔",
    error: "محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
    relogin: "براہ کرم دوبارہ لاگ ان کریں۔",
    voiceError: "آواز سمجھ نہیں آئی۔ دوبارہ کوشش کریں یا لکھ دیں۔",
    cats: {
      Materials: "سامان",
      Transport: "آمدورفت",
      Tools: "اوزار",
      Utilities: "بجلی، گیس، پانی",
      Rent: "کرایہ",
      Mobile: "موبائل",
      Repairs: "مرمت",
      "Helper Wages": "مزدور کی اجرت",
      Other: "دیگر",
    },
  },
};

const EXAMPLES = [
  "پانچ ہزار روپے احمد سے ملے",
  "پائپ پر دو ہزار روپے خرچ ہوئے",
  "ڈیڑھ ہزار کا پیٹرول لگا",
];

function getRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SR || null;
}

export default function VoiceLog() {
  const { language, isUrdu } = useLanguage();
  const t = translations[language] || translations.en;

  const [speechLang, setSpeechLang] = useState("ur-PK");
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const recRef = useRef(null);
  const supported = typeof window !== "undefined" && !!getRecognition();

  useEffect(() => {
    return () => {
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
    };
  }, []);

  function understand(sentence) {
    const result = parseVoiceEntry(sentence);
    setDraft({
      type: result.type || "",
      amount: result.amount ? String(result.amount) : "",
      category: result.category,
      date: result.date,
      note: result.text,
    });
    setMessage("");
    setError("");
  }

  function startListening() {
    const SR = getRecognition();
    if (!SR) return;

    setError("");
    setMessage("");

    const rec = new SR();
    rec.lang = speechLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const heard = event.results?.[0]?.[0]?.transcript || "";
      setText(heard);
      understand(heard);
    };
    rec.onerror = () => setError(t.voiceError);
    rec.onend = () => setListening(false);

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }

  function stopListening() {
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
  }

  function update(field, value) {
    setDraft((d) => {
      const next = { ...d, [field]: value };
      if (field === "type") {
        next.category = value === "income" ? "Work Income" : "Other";
      }
      return next;
    });
  }

  async function save() {
    const token = localStorage.getItem("taxready_token");
    if (!token) {
      setError(t.relogin);
      return;
    }
    if (!draft?.type || !(Number(draft.amount) > 0)) return;

    setSaving(true);
    setError("");
    setMessage("");

    const isIncome = draft.type === "income";
    const note = (draft.note || "").trim().slice(0, 500);
    const body = isIncome
      ? {
          transaction_type: "income",
          amount: Number(draft.amount),
          category: draft.category || "Work Income",
          description: note ? `Voice entry: ${note}` : "Voice entry",
          transaction_date: draft.date,
        }
      : {
          category: draft.category || "Other",
          description: note ? `Voice entry: ${note}` : "Voice entry",
          amount: Number(draft.amount),
          expense_date: draft.date,
        };

    try {
      const response = await fetch(
        `${API_BASE_URL}${isIncome ? "/transactions/" : "/jobs/expenses/standalone"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );
      if (!response.ok) throw new Error("save");
      setMessage(t.saved);
      setDraft(null);
      setText("");
    } catch {
      setError(t.error);
    } finally {
      setSaving(false);
    }
  }

  const needType = draft && !draft.type;
  const needAmount = draft && !(Number(draft.amount) > 0);
  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm";

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className="mx-auto max-w-2xl space-y-5 p-4">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{t.subtitle}</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {supported ? (
          <>
            <div className="mb-4 flex items-center gap-3 text-sm">
              <span className="text-slate-600">{t.speakIn}</span>
              <select
                value={speechLang}
                onChange={(e) => setSpeechLang(e.target.value)}
                className="rounded-lg border border-slate-300 px-2 py-1.5"
              >
                <option value="ur-PK">{t.urdu}</option>
                <option value="en-PK">{t.english}</option>
              </select>
            </div>

            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              className={
                "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-4 text-base font-semibold text-white " +
                (listening ? "bg-red-600" : "bg-emerald-600")
              }
            >
              {listening ? <MicOff size={22} /> : <Mic size={22} />}
              {listening ? `${t.listening} (${t.stop})` : t.tap}
            </button>
          </>
        ) : (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            {t.noSupport}
          </p>
        )}

        <p className="mt-3 text-xs text-slate-500">{t.privacy}</p>

        <label className="mt-5 block text-sm font-medium text-slate-700">
          {t.orType}
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.placeholder}
          rows={2}
          className={`${inputClass} mt-1`}
        />
        <button
          type="button"
          onClick={() => understand(text)}
          disabled={!text.trim()}
          className="mt-3 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {t.understand}
        </button>

        <div className="mt-4">
          <p className="text-xs text-slate-500">{t.examples}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setText(ex);
                  understand(ex);
                }}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          {message}
        </p>
      )}

      {draft && (
        <section
          data-testid="voice-draft"
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">{t.check}</h2>

          {needType && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {t.needType}
            </p>
          )}
          {needAmount && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {t.needAmount}
            </p>
          )}

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">{t.kind}</p>
            <div className="grid grid-cols-2 gap-2">
              {["income", "expense"].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => update("type", k)}
                  className={
                    "rounded-lg border px-3 py-2.5 text-sm font-semibold " +
                    (draft.type === k
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-slate-300 text-slate-600")
                  }
                >
                  {t[k]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-slate-700">
              {t.amount}
              <input
                type="number"
                min="1"
                inputMode="numeric"
                value={draft.amount}
                onChange={(e) => update("amount", e.target.value)}
                className={`${inputClass} mt-1`}
              />
            </label>

            <label className="text-sm text-slate-700">
              {t.date}
              <input
                type="date"
                value={draft.date}
                onChange={(e) => update("date", e.target.value)}
                className={`${inputClass} mt-1`}
              />
            </label>
          </div>

          {draft.type === "expense" && (
            <label className="block text-sm text-slate-700">
              {t.category}
              <select
                value={draft.category}
                onChange={(e) => update("category", e.target.value)}
                className={`${inputClass} mt-1`}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t.cats[c] || c}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block text-sm text-slate-700">
            {t.note}
            <input
              type="text"
              value={draft.note}
              onChange={(e) => update("note", e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>

          <button
            type="button"
            onClick={save}
            disabled={saving || needType || needAmount}
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-base font-semibold text-white disabled:opacity-40"
          >
            {saving ? t.saving : t.save}
          </button>
        </section>
      )}
    </div>
  );
}
