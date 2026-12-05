
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  ArrowLeft,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  TrendingUp,
  TrendingDown,
  Wallet,
  RefreshCw,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

import { getWorkerProfile } from "../services/api";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

// --------------------------------------------------
// TRANSLATIONS
// --------------------------------------------------

const translations = {
  en: {
    title: "Reports & Insights",
    subtitle:
      "Understand your business finances and track your performance.",
    back: "Back to Dashboard",
    startDate: "Start date",
    endDate: "End date",
    apply: "Apply filters",
    reset: "Reset",
    income: "Money received",
    expenses: "Total expenses",
    balance: "Net cash",
    records: "Transactions",
    categoryBreakdown: "Category-wise breakdown",
    monthlyComparison: "Monthly income vs. expenses",
    incomeByCategory: "Income by category",
    expensesByCategory: "Expenses by category",
    noData: "No records found for this period.",
    noCategoryData: "No category data available.",
    export: "Export CSV",
    print: "Print / Save PDF",
    loading: "Loading reports...",
    error: "Unable to load report data.",
    period: "Selected period",
    date: "Date",
    category: "Category",
    type: "Type",
    amount: "Amount",
    description: "Description",
    incomeLabel: "Income",
    expenseLabel: "Expenses",
    reportGenerated: "TaxReady AI - Financial Statement",
    allRecords: "All records",
    showing: "Showing",
    of: "of",
    transactions: "transactions",
    invalidRange: "Start date cannot be after end date.",
    retry: "Try again",

    workerDetails: "Worker details",
    trade: "Trade",
    city: "City",
    province: "Province",
    workerType: "Worker type",
    solo: "Independent worker",
    withHelpers: "Worker with helpers",
    notAvailable: "Not available",
    financialOverview: "Financial overview",
    outstandingUdhaar: "Outstanding udhaar",
    totalUdhaar: "Total credit given",
    collectedUdhaar: "Udhaar collected",
    pendingUdhaar: "Outstanding amount",
    udhaarRecords: "Udhaar records",
    generatedOn: "Generated on",
    disclaimerTitle: "Important disclaimer",
    disclaimer:
      "This statement is generated from records entered by the user. It is intended for personal financial record-keeping and income documentation only. It is not an official tax return, tax certificate, proof of tax compliance, or professional tax advice. Please verify all information before using it for official purposes.",
    noUdhaarData: "Udhaar information could not be loaded.",
    reportNote:
      "This statement reflects records entered in TaxReady AI.",
    jobPayment: "Job payment",
    jobExpense: "Job expense",
    businessExpense: "Business expense",

    excel: "Export Excel",
    cashNote:
      "This shows money actually received and spent in the selected period. Agreed job amounts and unpaid balances are not counted as income.",
    jobPerformance: "Job performance",
    jobsNote:
      "Jobs dated in the selected period. Received and expenses show everything recorded for each job.",
    profitNote: "Profit is shown only for completed jobs.",
    jobsCount: "Jobs",
    agreedTotal: "Agreed value",
    earnedTotal: "Completed work value",
    receivedTotal: "Received",
    outstandingTotal: "Still owed",
    jobExpensesTotal: "Job expenses",
    client: "Client",
    workStatus: "Work",
    paymentStatus: "Payment",
    profit: "Profit",
    noJobs: "No jobs in this period.",
    outstandingTitle: "Money customers still owe you",
    outstandingNote:
      "Shown as of today. Unpaid money is never counted as income.",
    owedJobs: "Owed on jobs",
    owedUdhaar: "Owed on old udhaar records",
    owedTotal: "Total owed",
    udhaarCollectedNote: "Udhaar collected (not counted as income)",
    receivedFromJobs: "Job payments received",
    jobExpenseTotal: "Job expenses",
    businessExpenseTotal: "Business expenses",
    sheetSummary: "Summary",
    sheetJobs: "Jobs",
    sheetRecords: "Records",
    st_planned: "Planned",
    st_in_progress: "In progress",
    st_completed: "Completed",
    st_cancelled: "Cancelled",
    st_paid: "Paid",
    st_partial: "Partly paid",
    st_unpaid: "Unpaid",
  },

  ur: {
    title: "رپورٹس اور مالی تجزیہ",
    subtitle: "اپنے کاروبار کی آمدنی اور اخراجات کا جائزہ لیں۔",
    back: "ڈیش بورڈ پر واپس جائیں",
    startDate: "شروع ہونے کی تاریخ",
    endDate: "آخری تاریخ",
    apply: "فلٹر لگائیں",
    reset: "ری سیٹ",
    income: "وصول شدہ رقم",
    expenses: "کل اخراجات",
    balance: "خالص نقد رقم",
    records: "ٹرانزیکشنز",
    categoryBreakdown: "قسم کے مطابق تفصیل",
    monthlyComparison: "ماہانہ آمدنی اور اخراجات",
    incomeByCategory: "قسم کے مطابق آمدنی",
    expensesByCategory: "قسم کے مطابق اخراجات",
    noData: "اس مدت کے لیے کوئی ریکارڈ نہیں ملا۔",
    noCategoryData: "کوئی تفصیل دستیاب نہیں۔",
    export: "CSV ڈاؤن لوڈ کریں",
    print: "پرنٹ / PDF محفوظ کریں",
    loading: "رپورٹ لوڈ ہو رہی ہے...",
    error: "رپورٹ لوڈ نہیں ہو سکی۔",
    period: "منتخب مدت",
    date: "تاریخ",
    category: "قسم",
    type: "نوعیت",
    amount: "رقم",
    description: "تفصیل",
    incomeLabel: "آمدنی",
    expenseLabel: "اخراجات",
    reportGenerated: "TaxReady AI - مالیاتی بیان",
    allRecords: "تمام ریکارڈ",
    showing: "دکھائے جا رہے ہیں",
    of: "میں سے",
    transactions: "ٹرانزیکشنز",
    invalidRange:
      "شروع ہونے کی تاریخ آخری تاریخ سے پہلے ہونی چاہیے۔",
    retry: "دوبارہ کوشش کریں",

    workerDetails: "مزدور کی تفصیلات",
    trade: "پیشہ",
    city: "شہر",
    province: "صوبہ",
    workerType: "کام کی نوعیت",
    solo: "آزاد مزدور",
    withHelpers: "مددگاروں کے ساتھ مزدور",
    notAvailable: "دستیاب نہیں",
    financialOverview: "مالیاتی خلاصہ",
    outstandingUdhaar: "بقایا ادھار",
    totalUdhaar: "کل دیا گیا ادھار",
    collectedUdhaar: "وصول شدہ ادھار",
    pendingUdhaar: "بقایا رقم",
    udhaarRecords: "ادھار کے ریکارڈ",
    generatedOn: "رپورٹ بنانے کی تاریخ",
    disclaimerTitle: "اہم وضاحت",
    disclaimer:
      "یہ بیان صارف کی درج کردہ معلومات کی بنیاد پر تیار کیا گیا ہے۔ یہ صرف ذاتی مالیاتی ریکارڈ اور آمدنی کی دستاویزات کے لیے ہے۔ یہ سرکاری ٹیکس ریٹرن، ٹیکس سرٹیفکیٹ، ٹیکس کی تعمیل کا ثبوت یا پیشہ ورانہ ٹیکس مشورہ نہیں ہے۔ سرکاری استعمال سے پہلے تمام معلومات کی تصدیق کریں۔",
    noUdhaarData: "ادھار کی معلومات لوڈ نہیں ہو سکیں۔",
    reportNote:
      "یہ بیان TaxReady AI میں درج کردہ ریکارڈ کی عکاسی کرتا ہے۔",
    jobPayment: "کام کی وصول شدہ ادائیگی",
    jobExpense: "کام کے اخراجات",
    businessExpense: "کاروباری اخراجات",

    excel: "Excel ڈاؤن لوڈ کریں",
    cashNote:
      "یہاں وہ رقم دکھائی گئی ہے جو منتخب مدت میں واقعی وصول ہوئی یا خرچ ہوئی۔ طے شدہ رقم اور باقی رقم کو آمدنی میں شمار نہیں کیا جاتا۔",
    jobPerformance: "کام کی کارکردگی",
    jobsNote:
      "منتخب مدت کے کام۔ وصول شدہ رقم اور اخراجات ہر کام کے مکمل ریکارڈ سے لیے گئے ہیں۔",
    profitNote: "منافع صرف مکمل شدہ کاموں کے لیے دکھایا جاتا ہے۔",
    jobsCount: "کام",
    agreedTotal: "طے شدہ رقم",
    earnedTotal: "مکمل شدہ کام کی مالیت",
    receivedTotal: "وصول شدہ",
    outstandingTotal: "ابھی باقی",
    jobExpensesTotal: "کام کے اخراجات",
    client: "گاہک",
    workStatus: "کام",
    paymentStatus: "ادائیگی",
    profit: "منافع",
    noJobs: "اس مدت میں کوئی کام نہیں۔",
    outstandingTitle: "گاہکوں کے ذمے آپ کی رقم",
    outstandingNote:
      "آج کی تاریخ کے مطابق۔ غیر وصول شدہ رقم کو آمدنی میں شمار نہیں کیا جاتا۔",
    owedJobs: "کاموں پر باقی",
    owedUdhaar: "پرانے ادھار ریکارڈ پر باقی",
    owedTotal: "کل باقی رقم",
    udhaarCollectedNote: "وصول شدہ ادھار (آمدنی میں شامل نہیں)",
    receivedFromJobs: "کاموں سے وصول شدہ رقم",
    jobExpenseTotal: "کام کے اخراجات",
    businessExpenseTotal: "کاروباری اخراجات",
    sheetSummary: "خلاصہ",
    sheetJobs: "کام",
    sheetRecords: "ریکارڈ",
    st_planned: "منصوبہ بند",
    st_in_progress: "جاری",
    st_completed: "مکمل",
    st_cancelled: "منسوخ",
    st_paid: "ادا شدہ",
    st_partial: "جزوی ادا",
    st_unpaid: "غیر ادا شدہ",
  },
};

// --------------------------------------------------
// DATE AND MONEY HELPERS
// --------------------------------------------------

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonthStart() {
  const today = new Date();

  return getLocalDateString(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(value, isUrdu = false) {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString(
    isUrdu ? "ur-PK" : "en-PK",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function escapeCSV(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function getMonthLabel(monthKey, isUrdu) {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString(
    isUrdu ? "ur-PK" : "en-PK",
    {
      month: "short",
      year: "2-digit",
    }
  );
}

// --------------------------------------------------
// REPORT API (all money calculations happen on the backend)
// --------------------------------------------------

async function fetchReportSummary(start, end) {
  const token = localStorage.getItem("taxready_token");

  const params = new URLSearchParams();
  if (start) params.set("start", start);
  if (end) params.set("end", end);

  const response = await fetch(
    `${API_BASE_URL}/reports/summary?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (response.status === 404) {
    throw new Error("REPORT_ENDPOINT_MISSING");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      typeof errorData.detail === "string"
        ? errorData.detail
        : "Unable to load the report."
    );
  }

  return response.json();
}

// --------------------------------------------------
// REPORTS COMPONENT
// --------------------------------------------------

export default function Reports({ onBack }) {
  const { isUrdu } = useLanguage();

  const t = translations[isUrdu ? "ur" : "en"];
  const direction = isUrdu ? "rtl" : "ltr";

  const [report, setReport] = useState(null);
  const [workerProfile, setWorkerProfile] = useState(null);

  const [startDate, setStartDate] = useState(getMonthStart());
  const [endDate, setEndDate] = useState(
    getLocalDateString(new Date())
  );

  const [appliedStartDate, setAppliedStartDate] =
    useState(getMonthStart());

  const [appliedEndDate, setAppliedEndDate] =
    useState(getLocalDateString(new Date()));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ------------------------------------------------
  // LOAD THE REPORT FROM THE BACKEND
  // ------------------------------------------------

  async function loadReport() {
    setLoading(true);
    setError("");

    try {
      const [reportResult, profileResult] = await Promise.allSettled([
        fetchReportSummary(appliedStartDate, appliedEndDate),
        getWorkerProfile(),
      ]);

      // Worker details load even if the report itself fails
      if (profileResult.status === "fulfilled") {
        const response = profileResult.value;
        setWorkerProfile(response?.profile || response || null);
      } else {
        console.error("Profile loading error:", profileResult.reason);
        setWorkerProfile(null);
      }

      if (reportResult.status === "rejected") {
        throw reportResult.reason;
      }

      setReport(reportResult.value);
    } catch (err) {
      console.error("Report loading error:", err);
      setError(
        err.message === "REPORT_ENDPOINT_MISSING"
          ? isUrdu
            ? "رپورٹ سروس بیک اینڈ پر نہیں ملی۔ براہ کرم backend\\app\\main.py میں reports router شامل کر کے بیک اینڈ دوبارہ چلائیں۔"
            : "The report service was not found on the backend. Add the reports router to backend\\app\\main.py and restart the backend."
          : err.message || t.error
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedStartDate, appliedEndDate]);

  // ------------------------------------------------
  // TURN BACKEND DATA INTO WHAT THE PAGE SHOWS
  // ------------------------------------------------

  function statusText(code) {
    return t[`st_${code}`] || code || "—";
  }

  function categoryText(category) {
    return category === "job_payment"
      ? t.jobPayment
      : category || "—";
  }

  function recordDescription(record) {
    const note = record.description || "";
    const client = record.client_name || "";

    if (record.source === "job_payment") {
      return (
        `${isUrdu ? "گاہک سے ادائیگی" : "Payment from"} ${client}` +
        (note ? ` - ${note}` : "")
      );
    }

    if (record.source === "job_expense") {
      return (
        note ||
        `${isUrdu ? "کام کے اخراجات" : "Expense for"} ${client}`
      );
    }

    if (record.source === "business_expense") {
      return note || t.businessExpense;
    }

    return note;
  }

  const overview = report?.overview;

  const filteredTransactions = useMemo(
    () =>
      (report?.records || []).map((record) => ({
        id: record.id,
        transaction_date: record.date,
        transaction_type: record.type,
        category: categoryText(record.category),
        description: recordDescription(record),
        amount: record.amount,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [report, isUrdu]
  );

  const totals = {
    income: Number(overview?.received_income || 0),
    expenses: Number(overview?.total_expenses || 0),
    balance: Number(overview?.net_cash || 0),
    count: Number(overview?.record_count || 0),
  };

  const incomeCategories = (report?.income_categories || []).map(
    (item) => ({
      category: categoryText(item.category),
      amount: Number(item.amount),
    })
  );

  const expenseCategories = (report?.expense_categories || []).map(
    (item) => ({
      category: categoryText(item.category),
      amount: Number(item.amount),
    })
  );

  const monthlyData = (report?.monthly || []).map((month) => ({
    month: month.month,
    income: Number(month.income),
    expenses: Number(month.expenses),
  }));

  const maximumMonthlyValue = Math.max(
    1,
    ...monthlyData.flatMap((month) => [
      month.income,
      month.expenses,
    ])
  );

  // ------------------------------------------------
  // FILTER ACTIONS
  // ------------------------------------------------

  function applyFilters() {
    if (startDate && endDate && startDate > endDate) {
      setError(t.invalidRange);
      return;
    }

    setError("");
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  }

  function resetFilters() {
    const firstDay = getMonthStart();
    const today = getLocalDateString(new Date());

    setStartDate(firstDay);
    setEndDate(today);
    setAppliedStartDate(firstDay);
    setAppliedEndDate(today);
    setError("");
  }

  // ------------------------------------------------
  // CSV EXPORT
  // ------------------------------------------------

  function exportCSV() {
    const headers = [
      t.date,
      t.category,
      t.type,
      t.amount,
      t.description,
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction.transaction_date,
      transaction.category,
      transaction.transaction_type === "income"
        ? t.incomeLabel
        : t.expenseLabel,
      transaction.amount,
      transaction.description || "",
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      `TaxReady-Financial-Report-${appliedStartDate}-to-${appliedEndDate}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }
  function exportExcel() {
    if (!report) return;

    const o = report.overview;
    const j = report.jobs_summary;
    const w = report.outstanding;
    const num = (value) => Number(value || 0);

    const summaryRows = [
      [t.reportGenerated],
      [t.period, appliedStartDate, appliedEndDate],
      [t.generatedOn, generatedDate],
      [],
      [t.financialOverview, isUrdu ? "رقم (روپے)" : "Amount (PKR)"],
      [t.income, num(o.received_income)],
      [`   ${t.receivedFromJobs}`, num(o.job_payments_received)],
      [t.expenses, num(o.total_expenses)],
      [`   ${t.jobExpenseTotal}`, num(o.job_expenses)],
      [`   ${t.businessExpenseTotal}`, num(o.business_expenses)],
      [t.balance, num(o.net_cash)],
      [],
      [t.jobPerformance, isUrdu ? "رقم (روپے)" : "Amount (PKR)"],
      [t.jobsCount, num(j.job_count)],
      [t.agreedTotal, num(j.agreed_total)],
      [t.earnedTotal, num(j.earned_total)],
      [t.receivedTotal, num(j.received_total)],
      [t.outstandingTotal, num(j.outstanding_total)],
      [t.jobExpensesTotal, num(j.expenses_total)],
      [],
      [t.outstandingTitle, isUrdu ? "رقم (روپے)" : "Amount (PKR)"],
      [t.owedJobs, num(w.jobs)],
      [t.owedUdhaar, num(w.udhaar)],
      [t.owedTotal, num(w.combined)],
      [t.udhaarCollectedNote, num(w.udhaar_collected)],
      [],
      [t.cashNote],
      [],
      [t.disclaimerTitle],
      [t.disclaimer],
    ];

    const jobHeader = [
      t.client,
      isUrdu ? "پیشہ" : "Trade",
      t.date,
      t.workStatus,
      t.paymentStatus,
      t.agreedTotal,
      t.earnedTotal,
      t.receivedTotal,
      t.outstandingTotal,
      t.jobExpensesTotal,
      t.profit,
    ];

    const jobRows = report.jobs.map((job) => [
      job.client_name,
      job.trade_type,
      job.job_date,
      statusText(job.work_status),
      statusText(job.payment_status),
      num(job.agreed_amount),
      num(job.earned),
      num(job.received),
      num(job.outstanding),
      num(job.expenses),
      job.profit === null ? "" : num(job.profit),
    ]);

    const recordHeader = [
      t.date,
      t.type,
      t.category,
      t.description,
      isUrdu ? "رقم (روپے)" : "Amount (PKR)",
    ];

    const recordRows = filteredTransactions.map((item) => [
      item.transaction_date,
      item.transaction_type === "income"
        ? t.incomeLabel
        : t.expenseLabel,
      item.category,
      item.description,
      num(item.amount),
    ]);

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
    summarySheet["!cols"] = [{ wch: 44 }, { wch: 18 }, { wch: 18 }];

    const jobsSheet = XLSX.utils.aoa_to_sheet([jobHeader, ...jobRows]);
    jobsSheet["!cols"] = [
      { wch: 22 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 14 },
      { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
      { wch: 14 },
    ];

    const recordsSheet = XLSX.utils.aoa_to_sheet([
      recordHeader,
      ...recordRows,
    ]);
    recordsSheet["!cols"] = [
      { wch: 12 }, { wch: 12 }, { wch: 22 }, { wch: 46 }, { wch: 16 },
    ];

    const workbook = XLSX.utils.book_new();
    workbook.Workbook = { Views: [{ RTL: isUrdu }] };

    XLSX.utils.book_append_sheet(workbook, summarySheet, t.sheetSummary);
    XLSX.utils.book_append_sheet(workbook, jobsSheet, t.sheetJobs);
    XLSX.utils.book_append_sheet(workbook, recordsSheet, t.sheetRecords);

    XLSX.writeFile(
      workbook,
      `TaxReady-Financial-Report-${appliedStartDate}-to-${appliedEndDate}.xlsx`
    );
  }

  function printReport() {
    window.print();
  }

  // ------------------------------------------------
  // CATEGORY DISPLAY
  // ------------------------------------------------

  function renderCategoryList(items) {
    if (items.length === 0) {
      return (
        <p className="report-no-category">
          {t.noCategoryData}
        </p>
      );
    }

    const total = items.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    return (
      <div className="report-category-list">
        {items.map((item) => {
          const percentage =
            total > 0 ? (item.amount / total) * 100 : 0;

          return (
            <div
              className="report-category-item"
              key={item.category}
            >
              <div className="report-category-heading">
                <strong>{item.category}</strong>
                <span>Rs. {formatMoney(item.amount)}</span>
              </div>

              <div className="report-progress-track">
                <div
                  className="report-progress-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <small>{percentage.toFixed(1)}%</small>
            </div>
          );
        })}
      </div>
    );
  }

  // ------------------------------------------------
  // PRINT AND PROFILE INFORMATION
  // ------------------------------------------------

  const generatedDate = new Date().toLocaleDateString(
    isUrdu ? "ur-PK" : "en-PK",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const profileTrade = workerProfile?.trade;
  const profileCity = workerProfile?.city;
  const profileProvince = workerProfile?.province;

  const workerType =
    workerProfile?.worker_type === "solo"
      ? t.solo
      : workerProfile?.worker_type === "with_helpers"
        ? t.withHelpers
        : t.notAvailable;

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

  return (
    <main className="reports-page" dir={direction}>
      <style>{`
        .reports-page {
          min-height: 100vh;
          background: #f6faf7;
          color: #244234;
          padding-bottom: 50px;
          font-family: Arial, "Noto Sans Arabic", sans-serif;
        }

        .reports-header {
          background: #ffffff;
          border-bottom: 1px solid #e5eee8;
          padding: 18px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .reports-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .reports-brand-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #e7f5eb;
          color: #258451;
        }

        .reports-brand h1 {
          font-size: 18px;
          margin: 0;
          font-weight: 750;
        }

        .reports-brand p {
          color: #718076;
          font-size: 12px;
          margin: 3px 0 0;
        }

        .reports-back-button,
        .reports-secondary-button,
        .reports-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 9px;
          padding: 10px 14px;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .reports-back-button,
        .reports-secondary-button {
          background: #ffffff;
          color: #365744;
          border: 1px solid #dce9df;
        }

        .reports-back-button:hover,
        .reports-secondary-button:hover {
          background: #f0f7f2;
        }

        .reports-primary-button {
          color: white;
          background: #278451;
          border: 1px solid #278451;
        }

        .reports-primary-button:hover {
          background: #1e7043;
        }

        .reports-primary-button:disabled,
        .reports-secondary-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .reports-content {
          max-width: 1200px;
          width: 90%;
          margin: 32px auto;
        }

        .reports-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 24px;
        }

        .reports-title-row h2 {
          font-size: 27px;
          margin: 0 0 7px;
          font-weight: 750;
        }

        .reports-title-row p {
          color: #718076;
          margin: 0;
          font-size: 14px;
        }

        .reports-actions {
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
        }

        .reports-filter-card,
        .reports-card {
          background: #ffffff;
          border: 1px solid #e5eee8;
          border-radius: 16px;
          padding: 22px;
          box-shadow: 0 5px 18px rgba(36, 66, 52, 0.035);
        }

        .reports-filter-card {
          margin-bottom: 22px;
        }

        .reports-filter-card h3 {
          margin: 0 0 17px;
          font-size: 16px;
        }

        .reports-filter-fields {
          display: flex;
          align-items: flex-end;
          gap: 14px;
          flex-wrap: wrap;
        }

        .reports-field {
          flex: 1;
          min-width: 180px;
        }

        .reports-field label {
          display: block;
          color: #596b60;
          font-size: 13px;
          margin-bottom: 7px;
          font-weight: 600;
        }

        .reports-field input {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #dce8df;
          border-radius: 9px;
          padding: 11px 12px;
          font-size: 14px;
          color: #244234;
          background: #ffffff;
        }

        .reports-field input:focus {
          outline: 2px solid #b9dfc6;
          border-color: #278451;
        }

        .reports-filter-buttons {
          display: flex;
          gap: 8px;
        }

        .reports-error {
          padding: 12px 15px;
          border-radius: 9px;
          background: #fff0ee;
          color: #b4433b;
          margin-bottom: 18px;
          font-size: 14px;
          overflow-wrap: anywhere;
        }

        .reports-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 22px;
        }

        .reports-summary-card {
          background: #ffffff;
          border: 1px solid #e5eee8;
          border-radius: 15px;
          padding: 19px;
          min-width: 0;
        }

        .reports-summary-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          margin-bottom: 15px;
        }

        .reports-income-icon {
          color: #16834c;
          background: #e8f7ed;
        }

        .reports-expense-icon {
          color: #d05b52;
          background: #fff0ed;
        }

        .reports-balance-icon {
          color: #4a7e60;
          background: #edf4ef;
        }

        .reports-count-icon {
          color: #52718a;
          background: #edf4f8;
        }

        .reports-summary-card p {
          color: #718076;
          font-size: 13px;
          margin: 0 0 9px;
        }

        .reports-summary-card h3 {
          font-size: 20px;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .reports-section-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 22px;
        }

        .reports-card h3 {
          font-size: 17px;
          margin: 0 0 21px;
        }

        .report-category-list {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .report-category-item {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .report-category-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 13px;
        }

        .report-category-heading strong {
          overflow-wrap: anywhere;
        }

        .report-category-heading span {
          font-weight: 650;
          white-space: nowrap;
        }

        .report-progress-track {
          height: 9px;
          border-radius: 20px;
          background: #edf3ef;
          overflow: hidden;
        }

        .report-progress-fill {
          height: 100%;
          border-radius: 20px;
          background: #48ae79;
        }

        .report-category-item small {
          color: #819087;
          font-size: 11px;
        }

        .report-no-category {
          color: #87938b;
          font-size: 13px;
        }

        .reports-monthly-chart {
          display: flex;
          flex-direction: column;
          gap: 21px;
        }

        .reports-month-row {
          display: grid;
          grid-template-columns: 75px minmax(0, 1fr);
          gap: 14px;
          align-items: center;
        }

        .reports-month-label {
          color: #53665a;
          font-size: 12px;
          font-weight: 650;
        }

        .reports-month-bars {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .reports-month-bar-track {
          height: 11px;
          background: #edf3ef;
          border-radius: 20px;
          overflow: hidden;
        }

        .reports-month-bar {
          height: 100%;
          border-radius: 20px;
          min-width: 0;
        }

        .reports-month-income {
          background: #48ae79;
        }

        .reports-month-expense {
          background: #e58a7f;
        }

        .reports-chart-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          margin-top: 20px;
          color: #66776c;
          font-size: 12px;
        }

        .reports-legend-item {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .reports-legend-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
        }

        .reports-table-card {
          margin-top: 22px;
        }

        .reports-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .reports-table {
          border-collapse: collapse;
          width: 100%;
          min-width: 650px;
          text-align: start;
        }

        .reports-table th {
          color: #718076;
          background: #f7faf8;
          font-size: 12px;
          font-weight: 650;
          padding: 13px;
          text-align: start;
        }

        .reports-table td {
          padding: 14px 13px;
          border-bottom: 1px solid #edf2ee;
          font-size: 13px;
          color: #43574a;
          vertical-align: top;
        }

        .reports-table td small {
          display: block;
          color: #829087;
          margin-top: 4px;
          max-width: 260px;
          overflow-wrap: anywhere;
        }

        .reports-type {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 650;
        }

        .reports-type-income {
          color: #16834c;
          background: #e8f7ed;
        }

        .reports-type-expense {
          color: #c6544a;
          background: #fff0ed;
        }

        .reports-amount-income {
          color: #16834c !important;
          font-weight: 700;
          white-space: nowrap;
        }

        .reports-amount-expense {
          color: #c6544a !important;
          font-weight: 700;
          white-space: nowrap;
        }

        .reports-empty,
        .reports-loading {
          text-align: center;
          padding: 38px 15px;
          color: #819087;
          font-size: 14px;
        }

        .reports-empty svg,
        .reports-loading svg {
          margin-bottom: 10px;
        }

        .reports-print-heading {
          display: none;
        }

        .reports-worker-details {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .reports-worker-detail {
          background: #f7faf8;
          padding: 13px;
          border-radius: 9px;
          min-width: 0;
        }

        .reports-worker-detail span {
          display: block;
          color: #718076;
          font-size: 12px;
          margin-bottom: 6px;
        }

        .reports-worker-detail strong {
          display: block;
          font-size: 14px;
          overflow-wrap: anywhere;
        }

        .reports-udhaar-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .reports-udhaar-item {
          background: #f7faf8;
          border-radius: 10px;
          padding: 14px;
        }

        .reports-udhaar-item span {
          display: block;
          color: #718076;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .reports-udhaar-item strong {
          font-size: 17px;
          overflow-wrap: anywhere;
        }

        .reports-udhaar-grid.reports-tiles-3 {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        @media (max-width: 900px) {
          .reports-udhaar-grid.reports-tiles-3 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        .reports-print-footer {
          display: none;
        }

        @media (max-width: 900px) {
          .reports-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .reports-udhaar-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .reports-content {
            width: 92%;
            margin-top: 23px;
          }

          .reports-header {
            padding: 14px 4%;
          }

          .reports-title-row {
            flex-direction: column;
          }

          .reports-title-row h2 {
            font-size: 23px;
          }

          .reports-section-grid {
            grid-template-columns: 1fr;
          }

          .reports-filter-fields {
            flex-direction: column;
            align-items: stretch;
          }

          .reports-filter-buttons {
            width: 100%;
          }

          .reports-filter-buttons button {
            flex: 1;
          }

          .reports-summary-card {
            padding: 14px;
          }

          .reports-summary-card h3 {
            font-size: 17px;
          }

          .reports-worker-details {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media print {
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .reports-page {
            background: #ffffff !important;
            padding: 0;
            color: #172c20;
          }

          .reports-header,
          .reports-filter-card,
          .reports-actions,
          .reports-back-button,
          .reports-title-row {
            display: none !important;
          }

          .reports-content {
            width: 100%;
            max-width: none;
            margin: 0;
          }

          .reports-print-heading {
            display: block !important;
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #278451;
          }

          .reports-print-heading h1 {
            font-size: 23px;
            margin: 0 0 7px;
            color: #206c43;
          }

          .reports-print-heading p {
            margin: 4px 0;
            font-size: 12px;
            color: #526358;
          }

          .reports-card,
          .reports-summary-card {
            box-shadow: none;
            break-inside: avoid;
            border: 1px solid #dce8df;
          }

          .reports-section-grid {
            break-inside: avoid;
          }

          .reports-worker-details,
          .reports-udhaar-grid {
            break-inside: avoid;
          }

          .reports-table-wrapper {
            overflow: visible;
          }

          .reports-table {
            min-width: 0;
          }

          .reports-table th,
          .reports-table td {
            padding: 8px 5px;
            font-size: 10px;
          }

          .reports-print-footer {
            display: block !important;
            margin-top: 25px;
            padding: 14px;
            border: 1px solid #dce8df;
            border-radius: 8px;
            font-size: 10px;
            line-height: 1.7;
            color: #526358;
            break-inside: avoid;
          }

          .reports-print-footer strong {
            display: block;
            color: #244234;
            margin-bottom: 5px;
            font-size: 11px;
          }

          @page {
            size: landscape;
            margin: 12mm;
          }
        }
      `}</style>

      <header className="reports-header">
        <div className="reports-brand">
          <div className="reports-brand-icon">
            <ChartNoAxesColumnIncreasing size={23} />
          </div>

          <div>
            <h1>TaxReady AI</h1>
            <p>{t.title}</p>
          </div>
        </div>

        <button
          className="reports-back-button"
          type="button"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          {t.back}
        </button>
      </header>

      <section className="reports-content">
        {/* Printed statement heading */}
        <div className="reports-print-heading">
          <h1>{t.reportGenerated}</h1>
          <p>{t.reportNote}</p>

          <p>
            <strong>{t.period}: </strong>
            {formatDate(appliedStartDate, isUrdu)}
            {" — "}
            {formatDate(appliedEndDate, isUrdu)}
          </p>

          <p>
            <strong>{t.generatedOn}: </strong>
            {generatedDate}
          </p>
        </div>

        <div className="reports-title-row">
          <div>
            <h2>{t.title}</h2>
            <p>{t.subtitle}</p>
          </div>

          <div className="reports-actions">
            <button
              type="button"
              className="reports-secondary-button"
              onClick={printReport}
              disabled={loading}
            >
              <Printer size={17} />
              {t.print}
            </button>

            <button
              type="button"
              className="reports-secondary-button"
              onClick={exportExcel}
              disabled={loading || !report}
            >
              <FileSpreadsheet size={17} />
              {t.excel}
            </button>

            <button
              type="button"
              className="reports-primary-button"
              onClick={exportCSV}
              disabled={loading || filteredTransactions.length === 0}
            >
              <Download size={17} />
              {t.export}
            </button>
          </div>
        </div>

        {/* Date filters */}
        <section className="reports-filter-card">
          <h3>
            <CalendarDays
              size={18}
              style={{
                verticalAlign: "middle",
                marginInlineEnd: 7,
              }}
            />
            {t.period}
          </h3>

          <div className="reports-filter-fields">
            <div className="reports-field">
              <label htmlFor="report-start-date">
                {t.startDate}
              </label>

              <input
                id="report-start-date"
                type="date"
                value={startDate}
                onChange={(event) =>
                  setStartDate(event.target.value)
                }
              />
            </div>

            <div className="reports-field">
              <label htmlFor="report-end-date">
                {t.endDate}
              </label>

              <input
                id="report-end-date"
                type="date"
                value={endDate}
                onChange={(event) =>
                  setEndDate(event.target.value)
                }
              />
            </div>

            <div className="reports-filter-buttons">
              <button
                type="button"
                className="reports-primary-button"
                onClick={applyFilters}
              >
                {t.apply}
              </button>

              <button
                type="button"
                className="reports-secondary-button"
                onClick={resetFilters}
              >
                {t.reset}
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="reports-error">
            {error}

            {error !== t.invalidRange && (
              <button
                type="button"
                onClick={loadReport}
                style={{
                  marginInlineStart: 12,
                  border: 0,
                  background: "transparent",
                  color: "inherit",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {t.retry}
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="reports-loading">
            <RefreshCw size={25} />
            <p>{t.loading}</p>
          </div>
        ) : (
          <>
            {/* Worker information */}
            <section
              className="reports-card"
              style={{ marginBottom: 22 }}
            >
              <h3>{t.workerDetails}</h3>

              <div className="reports-worker-details">
                <div className="reports-worker-detail">
                  <span>{t.trade}</span>
                  <strong>
                    {profileTrade || t.notAvailable}
                  </strong>
                </div>

                <div className="reports-worker-detail">
                  <span>{t.city}</span>
                  <strong>
                    {profileCity || t.notAvailable}
                  </strong>
                </div>

                <div className="reports-worker-detail">
                  <span>{t.province}</span>
                  <strong>
                    {profileProvince || t.notAvailable}
                  </strong>
                </div>

                <div className="reports-worker-detail">
                  <span>{t.workerType}</span>
                  <strong>{workerType}</strong>
                </div>
              </div>
            </section>

            {/* Financial summary */}
            <div className="reports-summary-grid">
              <div className="reports-summary-card">
                <div className="reports-summary-icon reports-income-icon">
                  <TrendingUp size={21} />
                </div>
                <p>{t.income}</p>
                <h3>Rs. {formatMoney(totals.income)}</h3>
              </div>

              <div className="reports-summary-card">
                <div className="reports-summary-icon reports-expense-icon">
                  <TrendingDown size={21} />
                </div>
                <p>{t.expenses}</p>
                <h3>Rs. {formatMoney(totals.expenses)}</h3>
              </div>

              <div className="reports-summary-card">
                <div className="reports-summary-icon reports-balance-icon">
                  <Wallet size={21} />
                </div>
                <p>{t.balance}</p>
                <h3>Rs. {formatMoney(totals.balance)}</h3>
              </div>

              <div className="reports-summary-card">
                <div className="reports-summary-icon reports-count-icon">
                  <FileText size={21} />
                </div>
                <p>{t.records}</p>
                <h3>{totals.count}</h3>
              </div>
            </div>

            <p className="report-no-category" style={{ margin: "0 0 18px" }}>
              {t.cashNote}
            </p>

            {/* Job performance */}
            <section
              className="reports-card"
              style={{ marginBottom: 22 }}
            >
              <h3>
                {t.jobPerformance} ({report?.jobs_summary?.job_count || 0})
              </h3>

              <p className="report-no-category" style={{ margin: "0 0 14px" }}>
                {t.jobsNote}
              </p>

              <div className="reports-udhaar-grid reports-tiles-3">
                <div className="reports-udhaar-item">
                  <span>{t.agreedTotal}</span>
                  <strong>Rs. {formatMoney(report?.jobs_summary?.agreed_total)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.earnedTotal}</span>
                  <strong>Rs. {formatMoney(report?.jobs_summary?.earned_total)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.receivedTotal}</span>
                  <strong>Rs. {formatMoney(report?.jobs_summary?.received_total)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.outstandingTotal}</span>
                  <strong>Rs. {formatMoney(report?.jobs_summary?.outstanding_total)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.jobExpensesTotal}</span>
                  <strong>Rs. {formatMoney(report?.jobs_summary?.expenses_total)}</strong>
                </div>
              </div>

              {(report?.jobs || []).length === 0 ? (
                <p className="report-no-category" style={{ marginTop: 14 }}>
                  {t.noJobs}
                </p>
              ) : (
                <>
                  <div className="reports-table-wrapper" style={{ marginTop: 16 }}>
                    <table className="reports-table">
                      <thead>
                        <tr>
                          <th>{t.client}</th>
                          <th>{t.date}</th>
                          <th>{t.workStatus}</th>
                          <th>{t.paymentStatus}</th>
                          <th>{t.agreedTotal}</th>
                          <th>{t.receivedTotal}</th>
                          <th>{t.outstandingTotal}</th>
                          <th>{t.jobExpensesTotal}</th>
                          <th>{t.profit}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.jobs.map((job) => (
                          <tr key={job.id}>
                            <td>
                              {job.client_name}
                              <small>{job.trade_type}</small>
                            </td>
                            <td>{formatDate(job.job_date, isUrdu)}</td>
                            <td>{statusText(job.work_status)}</td>
                            <td>{statusText(job.payment_status)}</td>
                            <td>Rs. {formatMoney(job.agreed_amount)}</td>
                            <td>Rs. {formatMoney(job.received)}</td>
                            <td>Rs. {formatMoney(job.outstanding)}</td>
                            <td>Rs. {formatMoney(job.expenses)}</td>
                            <td>
                              {job.profit === null
                                ? "—"
                                : `Rs. ${formatMoney(job.profit)}`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="report-no-category" style={{ marginTop: 10 }}>
                    {t.profitNote}
                  </p>
                </>
              )}
            </section>

            {/* Outstanding customer payments */}
            <section
              className="reports-card"
              style={{ marginBottom: 22 }}
            >
              <h3>{t.outstandingTitle}</h3>

              <p className="report-no-category" style={{ margin: "0 0 14px" }}>
                {t.outstandingNote}
              </p>

              <div className="reports-udhaar-grid">
                <div className="reports-udhaar-item">
                  <span>{t.owedJobs}</span>
                  <strong>Rs. {formatMoney(report?.outstanding?.jobs)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.owedUdhaar}</span>
                  <strong>Rs. {formatMoney(report?.outstanding?.udhaar)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.owedTotal}</span>
                  <strong>Rs. {formatMoney(report?.outstanding?.combined)}</strong>
                </div>
                <div className="reports-udhaar-item">
                  <span>{t.udhaarCollectedNote}</span>
                  <strong>Rs. {formatMoney(report?.outstanding?.udhaar_collected)}</strong>
                </div>
              </div>
            </section>

            {/* Category breakdown and monthly comparison */}
            {filteredTransactions.length === 0 ? (
              <section className="reports-card reports-empty">
                <FileText size={34} />
                <p>{t.noData}</p>
              </section>
            ) : (
              <>
                <div className="reports-section-grid">
                  <section className="reports-card">
                    <h3>{t.incomeByCategory}</h3>
                    {renderCategoryList(incomeCategories)}
                  </section>

                  <section className="reports-card">
                    <h3>{t.expensesByCategory}</h3>
                    {renderCategoryList(expenseCategories)}
                  </section>
                </div>

                <section
                  className="reports-card"
                  style={{ marginBottom: 22 }}
                >
                  <h3>{t.monthlyComparison}</h3>

                  <div className="reports-monthly-chart">
                    {monthlyData.map((month) => (
                      <div
                        className="reports-month-row"
                        key={month.month}
                      >
                        <div className="reports-month-label">
                          {getMonthLabel(month.month, isUrdu)}
                        </div>

                        <div className="reports-month-bars">
                          <div className="reports-month-bar-track">
                            <div
                              className="reports-month-bar reports-month-income"
                              style={{
                                width: `${
                                  (month.income /
                                    maximumMonthlyValue) *
                                  100
                                }%`,
                              }}
                              title={`${t.incomeLabel}: Rs. ${formatMoney(month.income)}`}
                            />
                          </div>

                          <div className="reports-month-bar-track">
                            <div
                              className="reports-month-bar reports-month-expense"
                              style={{
                                width: `${
                                  (month.expenses /
                                    maximumMonthlyValue) *
                                  100
                                }%`,
                              }}
                              title={`${t.expenseLabel}: Rs. ${formatMoney(month.expenses)}`}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="reports-chart-legend">
                    <span className="reports-legend-item">
                      <span
                        className="reports-legend-dot"
                        style={{ background: "#48ae79" }}
                      />
                      {t.incomeLabel}
                    </span>

                    <span className="reports-legend-item">
                      <span
                        className="reports-legend-dot"
                        style={{ background: "#e58a7f" }}
                      />
                      {t.expenseLabel}
                    </span>
                  </div>
                </section>

                {/* All records */}
                <section className="reports-card reports-table-card">
                  <h3>{t.allRecords}</h3>

                  <div className="reports-table-wrapper">
                    <table className="reports-table">
                      <thead>
                        <tr>
                          <th>{t.date}</th>
                          <th>{t.category}</th>
                          <th>{t.type}</th>
                          <th>{t.description}</th>
                          <th>{t.amount}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredTransactions.map((transaction) => {
                          const isIncome =
                            transaction.transaction_type === "income";

                          return (
                            <tr key={transaction.id}>
                              <td>
                                {formatDate(
                                  transaction.transaction_date,
                                  isUrdu
                                )}
                              </td>

                              <td>
                                {transaction.category || "—"}
                              </td>

                              <td>
                                <span
                                  className={
                                    isIncome
                                      ? "reports-type reports-type-income"
                                      : "reports-type reports-type-expense"
                                  }
                                >
                                  {isIncome
                                    ? t.incomeLabel
                                    : t.expenseLabel}
                                </span>
                              </td>

                              <td>
                                {transaction.description || "—"}
                              </td>

                              <td
                                className={
                                  isIncome
                                    ? "reports-amount-income"
                                    : "reports-amount-expense"
                                }
                              >
                                Rs. {formatMoney(transaction.amount)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {/* Printed disclaimer */}
            <footer className="reports-print-footer">
              <strong>{t.disclaimerTitle}</strong>
              {t.disclaimer}
              <br />
              <br />
              <strong>TaxReady AI</strong>
              {t.reportNote}
            </footer>
          </>
        )}
      </section>
    </main>
  );
}
