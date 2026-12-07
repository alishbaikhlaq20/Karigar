import { useEffect, useState } from "react";
import { Calculator } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import {
  downloadCalendar,
  fetchTaxEstimate,
  longDate,
  reminderText,
  rs,
  whatsappReminderLink,
} from "../utils/taxText";
import RuleCard, { RuleBadge } from "../components/RuleCard";

const translations = {
  en: {
    title: "Tax Estimate",
    subtitle: "A rough estimate of income tax from your recorded income and expenses. Not tax advice.",
    loading: "Preparing your estimate...",
    error: "Could not load the estimate. Please try again.",
    notFound: "No tax rates are stored for this year yet.",
    taxYear: "Tax year",
    period: "From {a} to {b}",
    yourNumbers: "Your numbers this tax year",
    income: "Money received",
    expenses: "Expenses",
    net: "Net profit (taxable income estimate)",
    limitTitle: "Tax-free limit",
    limitText: "{used}% of the {limit} tax-free limit is used.",
    estimate: "Estimated tax so far",
    rate: "Your top slab rate",
    paid: "Tax already paid or deducted (Rs)",
    paidHelp: "Optional. Tax your clients deducted or you paid in advance.",
    remaining: "Estimated tax still to pay",
    projection: "If you keep this pace for the whole year",
    projNet: "Projected net profit",
    projTax: "Projected tax",
    projNote: "A rough guess that assumes your income stays the same all year.",
    reminders: "Reminders",
    addCalendar: "Add to calendar",
    shareWhatsapp: "Send on WhatsApp",
    guide: "How to file your return",
    admin: "For administrators: edit rules",
    ratesTitle: "Tax rates used",
    slabIncome: "Annual income",
    slabTax: "Tax",
    nil: "Nil",
    over: "Above {a}",
    range: "{a} to {b}",
    plus: "{fixed} + {rate}% of the amount above {from}",
    ratePct: "{rate}% of the amount above {from}",
    source: "Source",
    verifiedOn: "Checked on",
    notes: "Good to know",
    v_official: "Official source",
    v_cross_checked: "Cross-checked, not yet read from an FBR page",
    v_unverified: "Not verified yet. Please confirm with FBR",
    disclaimer: "",
    why: "Why this matters: rates change with every budget. Each rule here shows where it came from and when it was checked.",
  },
  ur: {
    title: "ٹیکس کا اندازہ",
    subtitle: "آپ کی درج شدہ آمدنی اور اخراجات سے انکم ٹیکس کا موٹا اندازہ۔ یہ ٹیکس مشورہ نہیں ہے۔",
    loading: "اندازہ تیار ہو رہا ہے...",
    error: "اندازہ لوڈ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
    notFound: "اس سال کی ٹیکس شرحیں ابھی محفوظ نہیں ہیں۔",
    taxYear: "ٹیکس سال",
    period: "{a} سے {b} تک",
    yourNumbers: "اس ٹیکس سال میں آپ کے اعداد",
    income: "وصول شدہ رقم",
    expenses: "اخراجات",
    net: "خالص منافع (قابل ٹیکس آمدنی کا اندازہ)",
    limitTitle: "ٹیکس سے مستثنیٰ حد",
    limitText: "{limit} کی ٹیکس سے مستثنیٰ حد کا {used}٪ استعمال ہو چکا ہے۔",
    estimate: "اب تک کا اندازاً ٹیکس",
    rate: "آپ کے سلیب کی شرح",
    paid: "پہلے ادا یا کٹا ہوا ٹیکس (روپے)",
    paidHelp: "اختیاری۔ جو ٹیکس گاہکوں نے کاٹا یا آپ نے پیشگی دیا۔",
    remaining: "اندازاً باقی ٹیکس",
    projection: "اگر پورا سال یہی رفتار رہی",
    projNet: "متوقع خالص منافع",
    projTax: "متوقع ٹیکس",
    projNote: "یہ موٹا اندازہ ہے جو مانتا ہے کہ پورا سال آمدنی ایسی ہی رہے گی۔",
    reminders: "یاد دہانیاں",
    addCalendar: "کیلنڈر میں شامل کریں",
    shareWhatsapp: "واٹس ایپ پر بھیجیں",
    guide: "ریٹرن کیسے جمع کریں",
    admin: "ایڈمن کے لیے: اصول تبدیل کریں",
    ratesTitle: "استعمال شدہ ٹیکس شرحیں",
    slabIncome: "سالانہ آمدنی",
    slabTax: "ٹیکس",
    nil: "صفر",
    over: "{a} سے اوپر",
    range: "{a} سے {b}",
    plus: "{fixed} + {from} سے اوپر رقم کا {rate}٪",
    ratePct: "{from} سے اوپر رقم کا {rate}٪",
    source: "ماخذ",
    verifiedOn: "تصدیق کی تاریخ",
    notes: "جاننا مفید ہے",
    v_official: "سرکاری ماخذ",
    v_cross_checked: "کئی ذرائع سے ملایا گیا، ایف بی آر کے صفحے سے ابھی نہیں",
    v_unverified: "ابھی تصدیق نہیں ہوئی۔ ایف بی آر سے تصدیق کریں",
    disclaimer:
      "یہ آپ کی درج شدہ آمدنی اور اخراجات سے ایک موٹا اندازہ ہے۔ یہ ٹیکس کا تعین یا ٹیکس مشورہ نہیں ہے۔ آپ کا اصل ٹیکس آپ کی مکمل صورتحال، کٹوتیوں، ادائیگیوں پر پہلے کٹے ہوئے ٹیکس اور ایف بی آر کے قواعد پر منحصر ہے۔ ریٹرن جمع کرانے سے پہلے ایف بی آر یا ٹیکس ایڈوائزر سے تصدیق ضرور کریں۔",
    why: "اہم بات: شرحیں ہر بجٹ میں بدلتی ہیں۔ یہاں ہر اصول کے ساتھ ماخذ اور تصدیق کی تاریخ دکھائی جاتی ہے۔",
  },
};

function fill(template, values) {
  return Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, v), template);
}

function Stat({ label, value, tone = "text-slate-900" }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

export default function TaxEstimate({ onNavigate }) {
  const { language, isUrdu } = useLanguage();
  const t = translations[language] || translations.en;

  const [data, setData] = useState(null);
  const [state, setState] = useState("loading"); // loading | ok | error | notfound
  const [paid, setPaid] = useState(() => {
    try {
      return localStorage.getItem("taxready_tax_paid") || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    fetchTaxEstimate()
      .then((d) => {
        setData(d);
        setState("ok");
      })
      .catch((e) => setState(e.message === "notfound" ? "notfound" : "error"));
  }, []);

  function changePaid(value) {
    setPaid(value);
    try {
      localStorage.setItem("taxready_tax_paid", value);
    } catch {
      /* optional convenience only */
    }
  }

  const wrap = "mx-auto max-w-3xl space-y-5 p-4";

  if (state === "loading") return <p className={wrap}>{t.loading}</p>;
  if (state !== "ok")
    return (
      <p role="alert" className={`${wrap} text-red-700`}>
        {state === "notfound" ? t.notFound : t.error}
      </p>
    );

  const est = data.estimate_to_date;
  const slabs = data.slabs.payload.slabs;
  const paidNum = Math.max(0, Number(paid) || 0);
  const remaining = Math.max(0, est.tax - paidNum);
  const used = Math.round(data.tax_free_used_percent);

  function slabRange(s) {
    if (s.to == null) return fill(t.over, { a: rs(s.from) });
    return fill(t.range, { a: rs(s.from + (s.from ? 1 : 0)), b: rs(s.to) });
  }
  function slabTax(s) {
    if (!s.rate && !s.fixed) return t.nil;
    const rate = Math.round(s.rate * 100);
    return s.fixed
      ? fill(t.plus, { fixed: rs(s.fixed), rate, from: rs(s.from) })
      : fill(t.ratePct, { rate, from: rs(s.from) });
  }

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className={wrap}>
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Calculator size={24} /> {t.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t.subtitle}</p>
        <p className="mt-2 text-sm font-semibold text-slate-700">
          {t.taxYear} {data.tax_year} ·{" "}
          {fill(t.period, {
            a: longDate(data.period.start, isUrdu),
            b: longDate(data.period.end, isUrdu),
          })}
        </p>
      </header>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4" data-testid="tax-reminders">
        <h2 className="text-base font-bold text-amber-900">{t.reminders}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-amber-900">
          {data.reminders.map((r) => (
            <li key={r.id}>{reminderText(r, isUrdu)}</li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadCalendar(data.deadline, isUrdu)}
            className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white"
          >
            {t.addCalendar}
          </button>
          <a
            href={whatsappReminderLink(data.deadline, isUrdu)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white"
          >
            {t.shareWhatsapp}
          </a>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate("tax-guide")}
              className="rounded-lg border border-amber-600 px-3 py-2 text-sm font-semibold text-amber-800"
            >
              {t.guide}
            </button>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">{t.yourNumbers}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label={t.income} value={rs(data.income_received)} tone="text-emerald-700" />
          <Stat label={t.expenses} value={rs(data.expenses)} tone="text-red-700" />
          <Stat label={t.net} value={rs(data.net_profit)} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">{t.limitTitle}</h2>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${used >= 100 ? "bg-red-500" : used >= 80 ? "bg-amber-500" : "bg-emerald-500"}`}
            style={{ width: `${used}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-slate-600">
          {fill(t.limitText, { used, limit: rs(data.tax_free_limit) })}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label={t.estimate} value={rs(est.tax)} tone="text-slate-900" />
          <Stat label={t.rate} value={`${Math.round(est.marginal_rate * 100)}%`} />
        </div>

        <label className="mt-4 block text-sm font-medium text-slate-700">
          {t.paid}
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={paid}
            onChange={(e) => changePaid(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          />
        </label>
        <p className="mt-1 text-xs text-slate-500">{t.paidHelp}</p>
        <p className="mt-3 text-sm text-slate-700">
          {t.remaining}: <strong data-testid="tax-remaining">{rs(remaining)}</strong>
        </p>
      </section>

      {data.projection && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">{t.projection}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Stat label={t.projNet} value={rs(data.projection.net_income)} />
            <Stat label={t.projTax} value={rs(data.projection.tax)} />
          </div>
          <p className="mt-2 text-xs text-slate-500">{t.projNote}</p>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">{t.ratesTitle}</h2>
        <p className="mt-1 text-sm text-slate-600">{isUrdu ? data.slabs.title_ur : data.slabs.title_en}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-slate-500">
                <th className="py-2 pe-3 text-start font-medium">{t.slabIncome}</th>
                <th className="py-2 text-start font-medium">{t.slabTax}</th>
              </tr>
            </thead>
            <tbody>
              {slabs.map((s) => (
                <tr key={s.from} className="border-t border-slate-100">
                  <td className="py-2 pe-3">{slabRange(s)}</td>
                  <td className="py-2">{slabTax(s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <RuleBadge rule={data.slabs} isUrdu={isUrdu} showNote />
        <p className="mt-3 text-xs text-slate-500">{t.why}</p>
      </section>

      {data.rules?.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{t.notes}</h2>
          {data.rules.map((r) => (
            <RuleCard key={r.key} rule={r} />
          ))}
        </section>
      )}

      <p className="rounded-xl bg-slate-100 p-4 text-xs leading-5 text-slate-600">{isUrdu ? t.disclaimer : data.disclaimer}</p>

      {onNavigate && (
        <button
          type="button"
          onClick={() => onNavigate("tax-admin")}
          className="text-xs text-slate-500 underline"
        >
          {t.admin}
        </button>
      )}
    </div>
  );
}
