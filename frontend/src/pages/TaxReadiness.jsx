
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  Circle,
  FileCheck,
  Wallet,
  TrendingUp,
  TrendingDown,
  HandCoins,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { getTaxReadiness } from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const translations = {
  en: {
    title: "Tax Readiness",
    subtitle: "Understand how organized your financial records are.",
    score: "Record Organization Score",
    completed: "completed",
    checklist: "Your Readiness Checklist",
    documents: "Document Information",
    financial: "Financial Overview",
    incomeRecords: "Income Records",
    expenseRecords: "Expense Records",
    totalIncome: "Total Income",
    totalExpenses: "Total Expenses",
    outstanding: "Money owed to you",
    cnic: "CNIC",
    ntn: "NTN",
    license: "Trade License",
    available: "Available",
    missing: "Not recorded",
    well_organized: "Well Organized",
    in_progress: "In Progress",
    needs_attention: "Needs Attention",
    refresh: "Refresh",
    back: "Back to Dashboard",
    loading: "Loading your readiness information...",
    loadError: "Unable to load Tax Readiness information.",
    retry: "Try Again",
    disclaimerTitle: "Important Disclaimer",
    noTaxAdvice:
      "This score measures how well your records are organised and backed by evidence. It is not a tax assessment, legal opinion, or confirmation of tax compliance.",
    points: "points",
    breakdownTitle: "How your score is built",
    breakdownHelp:
      "Records backed by proof count more. A receipt counts fully, a bank or wallet payment counts a lot, and a typed cash entry counts least.",
    tipsTitle: "Best ways to improve",
    parts: {
      consistency: ["Regular records", "Income recorded in each of the last 3 months", "Record your work every month, even small jobs."],
      evidence: ["Proof behind records", "Receipts and bank/wallet payments", "Ask clients to pay by bank or wallet and keep receipts."],
      expense_completeness: ["Expenses on jobs", "Completed jobs that have expenses logged", "Add materials and transport to each finished job."],
      documents: ["Documents", "CNIC, NTN and trade licence uploaded", "Upload the documents you already have in Documents."],
      followup: ["Unpaid follow-up", "Old finished jobs still unpaid", "Send a reminder for jobs unpaid after 30 days."],
      checklist: ["Basics", "Profile, income and expenses started", "Complete your profile and add your first records."],
    },
  },
  ur: {
    title: "ٹیکس کی تیاری",
    subtitle: "اپنے مالی ریکارڈ کی ترتیب کا جائزہ لیں۔",
    score: "مالی ریکارڈ کی ترتیب کا اسکور",
    completed: "مکمل",
    checklist: "آپ کی تیاری کی فہرست",
    items: {
      profile: {
        title: "ورکر پروفائل",
        description: "اپنا ذاتی اور کاروباری پروفائل مکمل کریں۔",
      },
      income: {
        title: "آمدنی کے ریکارڈ",
        description: "اپنے کام سے وصول ہونے والی رقم درج کرنا شروع کریں۔",
      },
      expenses: {
        title: "اخراجات کے ریکارڈ",
        description: "اپنے کاروباری اخراجات درج کرنا شروع کریں۔",
      },
    },
    documents: "دستاویزات کی معلومات",
    financial: "مالی جائزہ",
    incomeRecords: "آمدنی کے ریکارڈ",
    expenseRecords: "اخراجات کے ریکارڈ",
    totalIncome: "کل آمدنی",
    totalExpenses: "کل اخراجات",
    outstanding: "آپ کے ذمے بقایا رقم",
    cnic: "شناختی کارڈ",
    ntn: "این ٹی این",
    license: "ٹریڈ لائسنس",
    available: "موجود ہے",
    missing: "درج نہیں",
    well_organized: "اچھی طرح منظم",
    in_progress: "کام جاری ہے",
    needs_attention: "توجہ کی ضرورت ہے",
    refresh: "تازہ کریں",
    back: "ڈیش بورڈ پر واپس جائیں",
    loading: "آپ کی معلومات لوڈ ہو رہی ہیں...",
    loadError: "ٹیکس تیاری کی معلومات لوڈ نہیں ہو سکیں۔",
    retry: "دوبارہ کوشش کریں",
    disclaimerTitle: "اہم وضاحت",
    noTaxAdvice:
      "یہ اسکور صرف مالی ریکارڈ کی ترتیب کو ظاہر کرتا ہے۔ یہ ٹیکس کا تخمینہ، قانونی رائے یا ٹیکس کی پابندی کی تصدیق نہیں ہے۔",
    points: "پوائنٹس",
    breakdownTitle: "آپ کا اسکور کیسے بنتا ہے",
    breakdownHelp:
      "ثبوت والے ریکارڈ زیادہ وزن رکھتے ہیں۔ رسید پوری گنی جاتی ہے، بینک یا والیٹ کی ادائیگی کافی گنی جاتی ہے، اور خود لکھی ہوئی نقد انٹری سب سے کم۔",
    tipsTitle: "بہتری کے بہترین طریقے",
    parts: {
      consistency: ["باقاعدہ ریکارڈ", "پچھلے 3 مہینوں میں ہر مہینے آمدنی درج ہو", "ہر مہینے اپنا کام درج کریں، چھوٹا کام بھی۔"],
      evidence: ["ریکارڈ کا ثبوت", "رسیدیں اور بینک/والیٹ کی ادائیگیاں", "گاہک سے بینک یا والیٹ میں ادائیگی لیں اور رسیدیں رکھیں۔"],
      expense_completeness: ["کام پر اخراجات", "مکمل کاموں پر اخراجات درج ہوں", "ہر مکمل کام میں سامان اور سفر کا خرچ شامل کریں۔"],
      documents: ["دستاویزات", "شناختی کارڈ، این ٹی این اور ٹریڈ لائسنس اپ لوڈ ہوں", "جو دستاویزات آپ کے پاس ہیں وہ دستاویزات میں اپ لوڈ کریں۔"],
      followup: ["بقایا کی پیروی", "پرانے مکمل کام جن کی رقم باقی ہے", "30 دن بعد بھی بقایا کاموں کے لیے یاد دہانی بھیجیں۔"],
      checklist: ["بنیادی باتیں", "پروفائل، آمدنی اور اخراجات شروع ہوں", "پروفائل مکمل کریں اور پہلے ریکارڈ درج کریں۔"],
    },
  },
};

function formatMoney(value, isUrdu) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat(isUrdu ? "ur-PK" : "en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function StatusBadge({ completed, labels }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
        completed
          ? "bg-green-100 text-green-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      {completed ? (
        <CheckCircle2 size={14} />
      ) : (
        <AlertCircle size={14} />
      )}
      {completed ? labels.completed : labels.missing}
    </span>
  );
}

function TaxReadiness({ onBack }) {
  const { language, isUrdu } = useLanguage();
  const t = translations[isUrdu || language === "ur" ? "ur" : "en"];

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReadiness = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getTaxReadiness();
      setData(result);
    } catch (err) {
      setError(
        err.message === "NETWORK_ERROR"
          ? "Unable to connect to the server. Please check your backend."
          : err.message || t.loadError
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReadiness();
  }, []);

  const score = Number(data?.score || 0);

  const statusColor =
    data?.status === "well_organized"
      ? "text-green-700 bg-green-100"
      : data?.status === "in_progress"
        ? "text-blue-700 bg-blue-100"
        : "text-amber-700 bg-amber-100";

  const documentItems = [
    {
      id: "cnic",
      label: t.cnic,
      available: data?.documents?.cnic?.available,
    },
    {
      id: "ntn",
      label: t.ntn,
      available: data?.documents?.ntn?.available,
    },
    {
      id: "trade_license",
      label: t.license,
      available: data?.documents?.trade_license?.available,
    },
  ];

  const financialCards = [
    {
      title: t.totalIncome,
      value: data?.financial_summary?.total_income,
      count: data?.financial_summary?.income_records,
      icon: TrendingUp,
      color: "text-green-700",
      background: "bg-green-50",
    },
    {
      title: t.totalExpenses,
      value: data?.financial_summary?.total_expenses,
      count: data?.financial_summary?.expense_records,
      icon: TrendingDown,
      color: "text-red-600",
      background: "bg-red-50",
    },
    {
      title: t.outstanding,
      value: data?.financial_summary?.outstanding_udhaar,
      count: null,
      icon: HandCoins,
      color: "text-amber-700",
      background: "bg-amber-50",
    },
  ];

  return (
    <div
      className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8"
      dir={isUrdu ? "rtl" : "ltr"}
    >
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <ArrowLeft size={16} />
                {t.back}
              </button>
            )}

            <button
              type="button"
              onClick={loadReadiness}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              {t.refresh}
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && !data && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <RefreshCw
              size={30}
              className="mx-auto mb-3 animate-spin text-green-700"
            />
            <p className="text-slate-600">{t.loading}</p>
          </div>
        )}

        {/* Error */}
        {error && !data && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">{t.loadError}</p>
            <p className="mt-1 text-sm">{error}</p>

            <button
              type="button"
              onClick={loadReadiness}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              {t.retry}
            </button>
          </div>
        )}

        {/* Readiness Dashboard */}
        {data && (
          <div className="space-y-6">

            {/* Score */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    {t.score}
                  </p>

                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-green-700">
                      {score}
                    </span>
                    <span className="text-lg text-slate-400">/ 100</span>
                  </div>

                  <p className="mt-2 text-sm text-slate-500">
                    {data.completed_items} / {data.total_items} {t.completed}
                  </p>
                </div>

                <div
                  className={`inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-semibold ${statusColor}`}
                >
                  <ShieldCheck size={18} />
                  {t[data.status] || data.status}
                </div>
              </div>

              <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-green-600 transition-all duration-700"
                  style={{
                    width: `${Math.min(100, Math.max(0, score))}%`,
                  }}
                />
              </div>
            </section>

            {/* Score breakdown */}
            {data.breakdown?.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                  {t.breakdownTitle}
                </h2>
                <p className="mt-1 mb-5 text-sm text-slate-500">
                  {t.breakdownHelp}
                </p>

                <div className="space-y-4">
                  {data.breakdown.map((part) => {
                    const info = t.parts?.[part.id];
                    const pct = part.max
                      ? Math.round((part.points / part.max) * 100)
                      : 0;
                    return (
                      <div key={part.id}>
                        <div className="flex items-baseline justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-800">
                              {info?.[0] || part.id}
                            </p>
                            <p className="text-xs text-slate-500">
                              {info?.[1]}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-slate-700">
                            {part.points} / {part.max}
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {data.tips?.length > 0 && (
                  <div className="mt-6 rounded-xl bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">
                      {t.tipsTitle}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-amber-900">
                      {data.tips.map((id) => (
                        <li key={id}>{t.parts?.[id]?.[2]}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* Checklist */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-slate-900">
                {t.checklist}
              </h2>

              <div className="space-y-4">
                {data.checklist?.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      {item.completed ? (
                        <CheckCircle2
                          size={22}
                          className="mt-0.5 shrink-0 text-green-600"
                        />
                      ) : (
                        <Circle
                          size={22}
                          className="mt-0.5 shrink-0 text-amber-500"
                        />
                      )}

                      <div>
                        <h3 className="font-semibold text-slate-800">
                          {t.items?.[item.id]?.title || item.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {t.items?.[item.id]?.description || item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:justify-end">
                      <span className="text-xs text-slate-400">
                        {item.points} {t.points}
                      </span>
                      <StatusBadge
                        completed={item.completed}
                        labels={{
                          completed: t.completed,
                          missing: t.needs_attention,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Documents */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <FileCheck className="text-green-700" size={22} />
                <h2 className="text-lg font-bold text-slate-900">
                  {t.documents}
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {documentItems.map((document) => (
                  <div
                    key={document.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <FileCheck
                        size={20}
                        className="text-slate-400"
                      />
                      <span className="font-medium text-slate-700">
                        {document.label}
                      </span>
                    </div>

                    <StatusBadge
                      completed={document.available}
                      labels={{
                        completed: t.available,
                        missing: t.missing,
                      }}
                    />
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {isUrdu
                  ? "یہ صرف آپ کے پروفائل میں درج دستاویزات کی معلومات ہیں۔"
                  : "This shows document information recorded in your worker profile."}
              </p>
            </section>

            {/* Financial Overview */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Wallet className="text-green-700" size={22} />
                <h2 className="text-lg font-bold text-slate-900">
                  {t.financial}
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {financialCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-500">
                          {card.title}
                        </p>

                        <div className={`rounded-xl p-2 ${card.background}`}>
                          <Icon size={21} className={card.color} />
                        </div>
                      </div>

                      <p className={`mt-4 text-2xl font-bold ${card.color}`}>
                        {formatMoney(card.value, isUrdu)}
                      </p>

                      {card.count !== null && (
                        <p className="mt-2 text-xs text-slate-400">
                          {card.count}{" "}
                          {card.title === t.totalIncome
                            ? t.incomeRecords
                            : t.expenseRecords}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Disclaimer */}
            <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={22}
                  className="mt-0.5 shrink-0 text-amber-700"
                />

                <div>
                  <h3 className="font-bold text-amber-900">
                    {t.disclaimerTitle}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-amber-800">
                    {t.noTaxAdvice}
                  </p>
                </div>
              </div>
            </section>

          </div>
        )}
      </div>
    </div>
  );
}

export default TaxReadiness;
