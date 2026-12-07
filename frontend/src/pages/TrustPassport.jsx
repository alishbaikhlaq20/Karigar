import { useEffect, useState } from "react";
import { Printer, ShieldCheck } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const translations = {
  en: {
    pageTitle: "Trust Passport",
    pageSubtitle:
      "A short income summary you can print or save as PDF and show to a bank, landlord or shop.",
    start: "From",
    end: "To",
    apply: "Update",
    hideNames: "Hide client names",
    print: "Print / Save PDF",
    loading: "Preparing your passport...",
    loadError: "Could not load your records. Please try again.",
    reportMissing:
      "The report service was not found on the backend. Update backend\\app\\main.py with the reports router and restart the backend.",
    docTitle: "Trust Passport",
    docSubtitle: "Income and work summary",
    worker: "Worker",
    trade: "Trade",
    location: "Location",
    workerType: "Worker type",
    solo: "Works alone",
    withHelpers: "Works with helpers",
    period: "Period",
    generated: "Generated on",
    figures: "Key figures (money actually received)",
    received: "Money received",
    expenses: "Expenses recorded",
    net: "Net cash",
    avgMonthly: "Average received per month",
    jobs: "Jobs in this period",
    completedJobs: "Completed jobs",
    owed: "Still owed by customers (today)",
    monthly: "Month by month",
    month: "Month",
    jobsTable: "Jobs",
    date: "Date",
    client: "Client",
    tradeCol: "Trade",
    status: "Status",
    agreed: "Agreed",
    receivedCol: "Received",
    clientLabel: "Client",
    noJobs: "No jobs in this period.",
    statuses: {
      planned: "Planned",
      in_progress: "In progress",
      completed: "Completed",
      cancelled: "Cancelled",
    },
    howTitle: "How to read this document",
    how1: "All figures come from records the worker entered in Karigar.",
    how2: "Only money actually received is counted as income. Agreed job amounts and unpaid balances are not counted.",
    how3: "These records have not been audited or verified by Karigar or any government body.",
    disclaimer:
      "This document is a personal income summary. It is not a tax return, tax certificate, income certificate or proof of tax compliance, and it is not professional tax advice.",
  },
  ur: {
    pageTitle: "ٹرسٹ پاسپورٹ",
    pageSubtitle:
      "آمدنی کا مختصر خلاصہ جسے آپ پرنٹ یا PDF محفوظ کر کے بینک، مالک مکان یا دکان کو دکھا سکتے ہیں۔",
    start: "شروع",
    end: "آخر",
    apply: "اپ ڈیٹ کریں",
    hideNames: "گاہکوں کے نام چھپائیں",
    print: "پرنٹ / PDF محفوظ کریں",
    loading: "آپ کا پاسپورٹ تیار ہو رہا ہے...",
    loadError: "ریکارڈ لوڈ نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔",
    reportMissing:
      "رپورٹ سروس بیک اینڈ پر نہیں ملی۔ main.py میں reports router شامل کر کے بیک اینڈ دوبارہ چلائیں۔",
    docTitle: "ٹرسٹ پاسپورٹ",
    docSubtitle: "آمدنی اور کام کا خلاصہ",
    worker: "کاریگر",
    trade: "پیشہ",
    location: "مقام",
    workerType: "کام کی نوعیت",
    solo: "اکیلا کام کرتا ہے",
    withHelpers: "مددگاروں کے ساتھ کام کرتا ہے",
    period: "مدت",
    generated: "تیار کرنے کی تاریخ",
    figures: "اہم اعداد و شمار (واقعی وصول شدہ رقم)",
    received: "وصول شدہ رقم",
    expenses: "درج شدہ اخراجات",
    net: "خالص نقد رقم",
    avgMonthly: "ماہانہ اوسط وصولی",
    jobs: "اس مدت کے کام",
    completedJobs: "مکمل شدہ کام",
    owed: "گاہکوں کے ذمے باقی (آج تک)",
    monthly: "مہینہ بہ مہینہ",
    month: "مہینہ",
    jobsTable: "کام",
    date: "تاریخ",
    client: "گاہک",
    tradeCol: "پیشہ",
    status: "حالت",
    agreed: "طے شدہ",
    receivedCol: "وصول شدہ",
    clientLabel: "گاہک",
    noJobs: "اس مدت میں کوئی کام نہیں۔",
    statuses: {
      planned: "منصوبہ بند",
      in_progress: "جاری",
      completed: "مکمل",
      cancelled: "منسوخ",
    },
    howTitle: "اس دستاویز کو کیسے سمجھیں",
    how1: "تمام اعداد و شمار ان ریکارڈز سے ہیں جو صارف نے کاریگر ایپ میں خود درج کیے۔",
    how2: "صرف واقعی وصول شدہ رقم کو آمدنی گنا گیا ہے۔ طے شدہ رقم اور باقی رقم شامل نہیں۔",
    how3: "ان ریکارڈز کی کاریگر ایپ یا کسی سرکاری ادارے نے آڈٹ یا تصدیق نہیں کی۔",
    disclaimer:
      "یہ دستاویز ذاتی آمدنی کا خلاصہ ہے۔ یہ ٹیکس ریٹرن، ٹیکس سرٹیفکیٹ، آمدنی کا سرٹیفکیٹ یا ٹیکس کی پابندی کا ثبوت نہیں اور نہ ہی پیشہ ورانہ ٹیکس مشورہ ہے۔",
  },
};

const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  })}`;

const iso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

function defaultRange() {
  const end = new Date();
  const start = new Date(end.getFullYear(), end.getMonth() - 5, 1);
  return { start: iso(start), end: iso(end) };
}

// every calendar month between two ISO dates, e.g. ["2026-07", ...]
function monthsBetween(start, end) {
  const result = [];
  const s = new Date(`${start}T00:00:00`);
  const e = new Date(`${end}T00:00:00`);
  let year = s.getFullYear();
  let month = s.getMonth();

  while (year < e.getFullYear() || (year === e.getFullYear() && month <= e.getMonth())) {
    result.push(`${year}-${String(month + 1).padStart(2, "0")}`);
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
    if (result.length > 60) break;
  }
  return result;
}

function monthLabel(key, isUrdu) {
  const [year, month] = key.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    isUrdu ? "ur-PK" : "en-GB",
    { month: "long", year: "numeric" }
  );
}

function longDate(value, isUrdu) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(
    isUrdu ? "ur-PK" : "en-GB",
    { day: "numeric", month: "long", year: "numeric" }
  );
}

async function api(path) {
  const token = localStorage.getItem("taxready_token");
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 404 && path.startsWith("/reports/")) {
    throw new Error("REPORT_ENDPOINT_MISSING");
  }
  if (!response.ok) throw new Error("LOAD_FAILED");

  return response.json();
}

export default function TrustPassport() {
  const { isUrdu } = useLanguage();
  const t = isUrdu ? translations.ur : translations.en;

  const [range, setRange] = useState(defaultRange);
  const [applied, setApplied] = useState(range);
  const [hideNames, setHideNames] = useState(false);

  const [report, setReport] = useState(null);
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [reportData, profileData, userData] = await Promise.all([
          api(`/reports/summary?start=${applied.start}&end=${applied.end}`),
          api("/profile/me").catch(() => null),
          api("/auth/me").catch(() => null),
        ]);

        if (cancelled) return;
        setReport(reportData);
        setProfile(profileData?.profile || profileData);
        setUser(userData?.user || userData);
      } catch (err) {
        if (cancelled) return;
        setError(err.message === "REPORT_ENDPOINT_MISSING" ? t.reportMissing : t.loadError);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applied]);

  function applyRange(event) {
    event.preventDefault();
    if (range.start && range.end && range.start <= range.end) {
      setApplied(range);
    }
  }

  const months = monthsBetween(applied.start, applied.end);
  const monthlyMap = Object.fromEntries(
    (report?.monthly || []).map((m) => [m.month, m])
  );
  const received = Number(report?.overview?.received_income || 0);
  const averageMonthly = months.length ? received / months.length : 0;
  const jobs = report?.jobs || [];
  const completedJobs = jobs.filter((job) => job.work_status === "completed").length;

  return (
    <div className="tp-page" dir={isUrdu ? "rtl" : "ltr"}>
      <style>{`
        .tp-page { max-width: 900px; margin: 0 auto; padding: 24px; color: #17251d; }
        .tp-page * { box-sizing: border-box; }
        .tp-top h1 { margin: 0 0 6px; font-size: 27px; }
        .tp-muted { color: #718078; font-size: 14px; margin: 0; }
        .tp-controls { display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end; margin: 18px 0; background: #fff; border: 1px solid #e3ebe5; border-radius: 13px; padding: 16px; }
        .tp-field { display: flex; flex-direction: column; gap: 6px; }
        .tp-field label { font-size: 13px; font-weight: 600; color: #405248; }
        .tp-field input[type=date] { border: 1px solid #d9e3dc; border-radius: 8px; padding: 10px 12px; font: inherit; }
        .tp-check { display: flex; align-items: center; gap: 8px; font-size: 14px; }
        .tp-btn { border: 0; border-radius: 9px; padding: 11px 16px; font-weight: 600; cursor: pointer; font-size: 14px; display: inline-flex; align-items: center; gap: 8px; }
        .tp-btn.primary { background: #16834b; color: #fff; }
        .tp-btn.secondary { background: #eaf4ed; color: #176b40; }
        .tp-alert { background: #fff0ed; color: #a33d2c; padding: 12px 14px; border-radius: 9px; margin: 12px 0; font-size: 14px; }

        .tp-sheet { background: #fff; border: 1px solid #dfe9e2; border-radius: 14px; padding: 32px; }
        .tp-head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; border-bottom: 3px solid #16834b; padding-bottom: 16px; margin-bottom: 20px; }
        .tp-head h2 { margin: 0; font-size: 26px; color: #12663a; display: flex; align-items: center; gap: 9px; }
        .tp-head p { margin: 4px 0 0; color: #5d6d63; font-size: 14px; }
        .tp-brand { font-size: 13px; color: #5d6d63; text-align: end; }
        .tp-info { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 24px; margin-bottom: 22px; }
        .tp-info div { font-size: 14px; }
        .tp-info span { color: #718078; display: block; font-size: 12px; }
        .tp-info strong { font-size: 15px; }
        .tp-sheet h3 { font-size: 15px; margin: 22px 0 10px; color: #12663a; }
        .tp-figures { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
        .tp-figure { background: #f4f9f6; border-radius: 10px; padding: 12px; }
        .tp-figure span { display: block; font-size: 12px; color: #5d6d63; margin-bottom: 6px; }
        .tp-figure strong { font-size: 18px; }
        .tp-figure.big { background: #e6f5eb; }
        .tp-table-wrap { overflow-x: auto; }
        .tp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .tp-table th { text-align: start; background: #f0f6f2; padding: 8px 10px; font-weight: 700; }
        .tp-table td { padding: 8px 10px; border-bottom: 1px solid #edf2ef; }
        .tp-table td.num, .tp-table th.num { text-align: end; white-space: nowrap; }
        .tp-how { background: #f7faf8; border-radius: 10px; padding: 12px 16px; font-size: 13px; line-height: 1.7; }
        .tp-how ul { margin: 6px 0 0; padding-inline-start: 18px; list-style: disc; }
        .tp-disclaimer { margin-top: 18px; font-size: 12px; color: #6b5a1f; background: #fff8e6; border: 1px solid #f1e1a8; border-radius: 10px; padding: 11px 14px; line-height: 1.6; }

        @media (max-width: 640px) {
          .tp-page { padding: 14px; }
          .tp-sheet { padding: 18px; }
          .tp-figures { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tp-info { grid-template-columns: 1fr; }
          .tp-head { flex-direction: column; }
          .tp-brand { text-align: start; }
        }

        @media print {
          @page { size: A4; margin: 14mm; }
          body * { visibility: hidden; }
          .tp-sheet, .tp-sheet * { visibility: visible; }
          .tp-sheet { position: absolute; inset-inline-start: 0; top: 0; width: 100%; border: 0; border-radius: 0; padding: 0; }
          body { background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .tp-table tr { break-inside: avoid; }
          .tp-head { margin-bottom: 12px; padding-bottom: 10px; }
          .tp-info { margin-bottom: 10px; gap: 6px 24px; }
          .tp-sheet h3 { margin: 14px 0 6px; }
          .tp-figure { padding: 8px 10px; }
          .tp-table { font-size: 11px; }
          .tp-table th, .tp-table td { padding: 4px 8px; }
          .tp-how, .tp-disclaimer { font-size: 11px; padding: 8px 12px; line-height: 1.5; }
          .tp-disclaimer { margin-top: 10px; }
        }
      `}</style>

      <div className="tp-top">
        <h1>{t.pageTitle}</h1>
        <p className="tp-muted">{t.pageSubtitle}</p>
      </div>

      <form className="tp-controls" onSubmit={applyRange}>
        <div className="tp-field">
          <label>{t.start}</label>
          <input
            type="date"
            value={range.start}
            max={range.end}
            onChange={(e) => setRange({ ...range, start: e.target.value })}
            required
          />
        </div>
        <div className="tp-field">
          <label>{t.end}</label>
          <input
            type="date"
            value={range.end}
            min={range.start}
            onChange={(e) => setRange({ ...range, end: e.target.value })}
            required
          />
        </div>
        <button className="tp-btn secondary" type="submit">
          {t.apply}
        </button>
        <label className="tp-check">
          <input
            type="checkbox"
            checked={hideNames}
            onChange={(e) => setHideNames(e.target.checked)}
          />
          {t.hideNames}
        </label>
        <button
          type="button"
          className="tp-btn primary"
          onClick={() => window.print()}
          disabled={loading || !report}
        >
          <Printer size={16} /> {t.print}
        </button>
      </form>

      {error && <div className="tp-alert">{error}</div>}
      {loading && !report && <p className="tp-muted">{t.loading}</p>}

      {report && (
        <div className="tp-sheet">
          <div className="tp-head">
            <div>
              <h2>
                <ShieldCheck size={26} /> {t.docTitle}
              </h2>
              <p>{t.docSubtitle}</p>
            </div>
            <div className="tp-brand">
              Karigar
              <br />
              {t.generated}: {longDate(iso(new Date()), isUrdu)}
            </div>
          </div>

          <div className="tp-info">
            <div>
              <span>{t.worker}</span>
              <strong>{user?.full_name || "—"}</strong>
            </div>
            <div>
              <span>{t.trade}</span>
              <strong>{profile?.trade || "—"}</strong>
            </div>
            <div>
              <span>{t.location}</span>
              <strong>
                {[profile?.city, profile?.province].filter(Boolean).join(", ") || "—"}
              </strong>
            </div>
            <div>
              <span>{t.workerType}</span>
              <strong>
                {profile?.worker_type === "with_helpers" ? t.withHelpers : profile ? t.solo : "—"}
              </strong>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <span>{t.period}</span>
              <strong>
                {longDate(applied.start, isUrdu)} – {longDate(applied.end, isUrdu)}
              </strong>
            </div>
          </div>

          <h3>{t.figures}</h3>
          <div className="tp-figures">
            <div className="tp-figure big">
              <span>{t.received}</span>
              <strong>{money(received)}</strong>
            </div>
            <div className="tp-figure">
              <span>{t.expenses}</span>
              <strong>{money(report.overview.total_expenses)}</strong>
            </div>
            <div className="tp-figure">
              <span>{t.net}</span>
              <strong>{money(report.overview.net_cash)}</strong>
            </div>
            <div className="tp-figure">
              <span>{t.avgMonthly}</span>
              <strong>{money(averageMonthly)}</strong>
            </div>
            <div className="tp-figure">
              <span>{t.jobs}</span>
              <strong>
                {jobs.length} ({t.completedJobs}: {completedJobs})
              </strong>
            </div>
            <div className="tp-figure">
              <span>{t.owed}</span>
              <strong>{money(report.outstanding.combined)}</strong>
            </div>
          </div>

          <h3>{t.monthly}</h3>
          <div className="tp-table-wrap">
            <table className="tp-table">
              <thead>
                <tr>
                  <th>{t.month}</th>
                  <th className="num">{t.received}</th>
                  <th className="num">{t.expenses}</th>
                </tr>
              </thead>
              <tbody>
                {months.map((key) => (
                  <tr key={key}>
                    <td>{monthLabel(key, isUrdu)}</td>
                    <td className="num">{money(monthlyMap[key]?.income)}</td>
                    <td className="num">{money(monthlyMap[key]?.expenses)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3>{t.jobsTable}</h3>
          {jobs.length === 0 ? (
            <p className="tp-muted">{t.noJobs}</p>
          ) : (
            <div className="tp-table-wrap">
              <table className="tp-table">
                <thead>
                  <tr>
                    <th>{t.date}</th>
                    <th>{t.client}</th>
                    <th>{t.tradeCol}</th>
                    <th>{t.status}</th>
                    <th className="num">{t.agreed}</th>
                    <th className="num">{t.receivedCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job, index) => (
                    <tr key={job.id}>
                      <td>{job.job_date}</td>
                      <td>
                        {hideNames ? `${t.clientLabel} ${jobs.length - index}` : job.client_name}
                      </td>
                      <td>{job.trade_type}</td>
                      <td>{t.statuses[job.work_status] || job.work_status}</td>
                      <td className="num">{money(job.agreed_amount)}</td>
                      <td className="num">{money(job.received)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3>{t.howTitle}</h3>
          <div className="tp-how">
            <ul>
              <li>{t.how1}</li>
              <li>{t.how2}</li>
              <li>{t.how3}</li>
            </ul>
          </div>

          <div className="tp-disclaimer">{t.disclaimer}</div>
        </div>
      )}
    </div>
  );
}
