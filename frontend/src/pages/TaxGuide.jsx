import { useEffect, useState } from "react";
import { ExternalLink, FileCheck2 } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import RuleCard, { RuleBadge } from "../components/RuleCard";
import { fetchTaxRules } from "../utils/taxText";

const IRIS_URL = "https://e.fbr.gov.pk";

const translations = {
  en: {
    title: "How to file your income tax return",
    subtitle: "A simple walkthrough of filing on FBR's Iris portal. FBR's screens can change, so follow what you see on the screen.",
    ready: "Have these ready",
    readyItems: [
      "Your CNIC (it is your Iris user ID, without dashes)",
      "Your NTN and your Iris password and PIN",
      "Your income and expense totals for the tax year (Reports page)",
      "Proof of tax your clients deducted, if any",
      "Your receipts",
      "Details of your assets and debts for the wealth statement",
    ],
    steps: "Steps",
    openIris: "Open FBR Iris",
    openReports: "Open my Reports",
    openPassport: "Open Trust Passport",
    back: "Back to Tax Estimate",
    loading: "Loading...",
    error: "Could not load the guide. Please try again.",
    help: "Not sure? A tax adviser can file for you. This guide is not tax advice.",
  },
  ur: {
    title: "انکم ٹیکس ریٹرن کیسے جمع کریں",
    subtitle: "ایف بی آر کے آئرس پورٹل پر ریٹرن جمع کرانے کا آسان طریقہ۔ ایف بی آر کی اسکرینیں بدل سکتی ہیں، اس لیے جو اسکرین پر نظر آئے اسی کی پیروی کریں۔",
    ready: "یہ چیزیں تیار رکھیں",
    readyItems: [
      "آپ کا شناختی کارڈ (یہی آپ کا آئرس یوزر آئی ڈی ہے، بغیر ڈیش کے)",
      "آپ کا این ٹی این اور آئرس کا پاس ورڈ اور پن",
      "ٹیکس سال کی آمدنی اور اخراجات کے مجموعے (رپورٹس کا صفحہ)",
      "گاہکوں کے کاٹے ہوئے ٹیکس کا ثبوت، اگر کوئی ہو",
      "آپ کی رسیدیں",
      "گوشوارہ اثاثہ جات کے لیے اپنے اثاثوں اور قرضوں کی تفصیل",
    ],
    steps: "مراحل",
    openIris: "ایف بی آر آئرس کھولیں",
    openReports: "میری رپورٹس کھولیں",
    openPassport: "ٹرسٹ پاسپورٹ کھولیں",
    back: "ٹیکس کے اندازے پر واپس",
    loading: "لوڈ ہو رہا ہے...",
    error: "گائیڈ لوڈ نہیں ہو سکی۔ دوبارہ کوشش کریں۔",
    help: "یقین نہیں؟ ٹیکس ایڈوائزر آپ کی طرف سے ریٹرن جمع کرا سکتا ہے۔ یہ گائیڈ ٹیکس مشورہ نہیں ہے۔",
  },
};

export default function TaxGuide({ onNavigate }) {
  const { language, isUrdu } = useLanguage();
  const t = translations[language] || translations.en;
  const [rules, setRules] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchTaxRules().then(setRules).catch(() => setFailed(true));
  }, []);

  const wrap = "mx-auto max-w-3xl space-y-5 p-4";
  if (failed) return <p role="alert" className={`${wrap} text-red-700`}>{t.error}</p>;
  if (!rules) return <p className={wrap}>{t.loading}</p>;

  const guide = rules.find((r) => r.key === "filing_steps");
  const penalty = rules.find((r) => r.key === "late_filing_penalty");
  const steps = guide?.payload?.steps || [];

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className={wrap}>
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <FileCheck2 size={24} /> {t.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t.subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={IRIS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
          >
            {t.openIris} <ExternalLink size={14} />
          </a>
          {onNavigate && (
            <>
              <button type="button" onClick={() => onNavigate("reports")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">
                {t.openReports}
              </button>
              <button type="button" onClick={() => onNavigate("trust-passport")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">
                {t.openPassport}
              </button>
            </>
          )}
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">{t.ready}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-700">
          {t.readyItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">{t.steps}</h2>
        <ol data-testid="filing-steps" className="mt-3 list-decimal space-y-3 ps-5 text-sm text-slate-700">
          {steps.map((s) => (
            <li key={s.en}>{isUrdu ? s.ur : s.en}</li>
          ))}
        </ol>
        {guide && <RuleBadge rule={guide} isUrdu={isUrdu} showNote />}
      </section>

      {penalty && <RuleCard rule={penalty} />}

      <p className="rounded-xl bg-slate-100 p-4 text-xs leading-5 text-slate-600">{t.help}</p>

      {onNavigate && (
        <button type="button" onClick={() => onNavigate("tax-estimate")} className="text-sm text-slate-600 underline">
          {t.back}
        </button>
      )}
    </div>
  );
}
