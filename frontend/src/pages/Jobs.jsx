
import { useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { buildReminder, whatsappLink } from "../utils/reminder";
import ReceiptControl from "../components/ReceiptControl";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("taxready_token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Something went wrong. Please try again."
    );
  }

  return data;
}


const translations = {
  en: {
    title: "Job Ledger",
    subtitle: "Track your work, expenses, customer payments and outstanding balances.",
    addJob: "+ Add New Job",
    closeForm: "Close Form",
    totalAgreed: "Total Agreed Work",
    paymentsReceived: "Payments Received",
    outstanding: "Outstanding",
    jobExpenses: "Job Expenses",
    createJob: "Create a Job Record",
    clientName: "Client Name *",
    clientPhone: "Client Phone",
    tradeType: "Trade / Job Type *",
    jobDate: "Job Date *",
    agreedAmount: "Agreed Amount (Rs.) *",
    workStatus: "Work Status *",
    workDescription: "Work Description",
    additionalNotes: "Additional Notes",
    phClient: "e.g. Ahmed",
    phTrade: "e.g. Plumbing",
    phDescription: "Describe the work performed...",
    phNotes: "Any additional details...",
    saveJob: "Save Job",
    saving: "Saving...",
    cancel: "Cancel",
    refresh: "Refresh",
    yourJobs: "Your Jobs",
    loading: "Loading your jobs...",
    noJobs: "No jobs recorded yet",
    noJobsText: "Create your first job to start tracking income, expenses and payments.",
    agreed: "Agreed Amount",
    received: "Received",
    expenses: "Expenses",
    viewDetails: "View Details",
    hideDetails: "Hide Details",
    addExpense: "+ Add Expense",
    recordPayment: "+ Record Payment",
    addExpenseTitle: "Add Job Expense",
    editExpenseTitle: "Edit Job Expense",
    category: "Category *",
    amount: "Amount (Rs.) *",
    expenseDate: "Expense Date *",
    description: "Description",
    phExpense: "e.g. PVC pipes",
    saveExpense: "Save Expense",
    updateExpense: "Update Expense",
    paymentTitle: "Record Customer Payment",
    editPaymentTitle: "Edit Customer Payment",
    remaining: "Remaining balance:",
    paymentAmount: "Payment Amount (Rs.) *",
    paymentDate: "Payment Date *",
    paymentMethod: "Payment Method *",
    paymentNote: "Payment Note",
    phNote: "Optional note",
    savePayment: "Save Payment",
    updatePayment: "Update Payment",
    summary: "Job Financial Summary",
    workStatusLabel: "Work status",
    earned: "Earned (completed jobs)",
    paymentsReceivedLabel: "Payments received",
    outstandingBalance: "Outstanding balance",
    totalExpenses: "Total expenses",
    profit: "Profit (earned minus expenses)",
    notes: "Notes",
    paymentHistory: "Payment history",
    expenseHistory: "Expense history",
    noPayments: "No payments recorded yet.",
    noExpenses: "No expenses recorded yet.",
    edit: "Edit",
    remove: "Delete",
    jobCreated: "Job created successfully.",
    expenseUpdated: "Expense updated successfully.",
    expenseAdded: "Expense added successfully.",
    paymentUpdated: "Payment updated successfully.",
    paymentRecorded: "Payment recorded successfully.",
    paymentDeleted: "Payment deleted.",
    expenseDeleted: "Expense deleted.",
    confirmPayment: "Delete this payment of {amount}? The job's outstanding balance will go back up.",
    confirmExpense: "Delete this expense of {amount}?",
    genericError: "Something went wrong. Please try again.",
    reminder: "Send Reminder",
    reminderTitle: "Payment reminder for the customer",
    reminderHelp: "Check the message, change it if you like, then send it yourself. Karigar does not send messages.",
    reminderLang: "Message language",
    langUr: "Urdu",
    langRoman: "Roman Urdu",
    langEn: "English",
    openWhatsapp: "Open WhatsApp",
    copyMessage: "Copy message",
    copied: "Message copied.",
    noPhone: "Add a valid mobile number (03XXXXXXXXX) to this job to send on WhatsApp. You can still copy the message.",
    close: "Close",
    work: { planned: "Planned", in_progress: "In Progress", completed: "Completed", cancelled: "Cancelled" },
    pay: { unpaid: "Unpaid", partial: "Partial", paid: "Paid", cancelled: "Cancelled" },
    method: { cash: "Cash", bank: "Bank Transfer", easypaisa: "Easypaisa", jazzcash: "JazzCash", other: "Other" },
    cat: { Materials: "Materials", Transport: "Transport", "Helper Wages": "Helper Wages", Tools: "Tools", Food: "Food", Other: "Other" },
  },
  ur: {
    title: "کام کا ریکارڈ",
    subtitle: "اپنے کام، اخراجات، گاہکوں کی ادائیگیاں اور باقی رقم کا حساب رکھیں۔",
    addJob: "+ نیا کام شامل کریں",
    closeForm: "فارم بند کریں",
    totalAgreed: "کل طے شدہ کام",
    paymentsReceived: "وصول شدہ ادائیگیاں",
    outstanding: "باقی رقم",
    jobExpenses: "کام کے اخراجات",
    createJob: "نیا کام درج کریں",
    clientName: "گاہک کا نام *",
    clientPhone: "گاہک کا فون",
    tradeType: "کام کی قسم *",
    jobDate: "کام کی تاریخ *",
    agreedAmount: "طے شدہ رقم (روپے) *",
    workStatus: "کام کی حالت *",
    workDescription: "کام کی تفصیل",
    additionalNotes: "اضافی نوٹس",
    phClient: "مثلاً احمد",
    phTrade: "مثلاً پلمبنگ",
    phDescription: "کیا کام کیا گیا، لکھیں...",
    phNotes: "کوئی اضافی بات...",
    saveJob: "کام محفوظ کریں",
    saving: "محفوظ ہو رہا ہے...",
    cancel: "منسوخ کریں",
    refresh: "دوبارہ لوڈ کریں",
    yourJobs: "آپ کے کام",
    loading: "کام لوڈ ہو رہے ہیں...",
    noJobs: "ابھی کوئی کام درج نہیں",
    noJobsText: "آمدنی، اخراجات اور ادائیگیوں کا حساب رکھنے کے لیے اپنا پہلا کام درج کریں۔",
    agreed: "طے شدہ رقم",
    received: "وصول شدہ",
    expenses: "اخراجات",
    viewDetails: "تفصیل دیکھیں",
    hideDetails: "تفصیل چھپائیں",
    addExpense: "+ خرچ شامل کریں",
    recordPayment: "+ ادائیگی درج کریں",
    addExpenseTitle: "کام کا خرچ شامل کریں",
    editExpenseTitle: "کام کے خرچ میں ترمیم",
    category: "قسم *",
    amount: "رقم (روپے) *",
    expenseDate: "خرچ کی تاریخ *",
    description: "تفصیل",
    phExpense: "مثلاً پی وی سی پائپ",
    saveExpense: "خرچ محفوظ کریں",
    updateExpense: "خرچ اپ ڈیٹ کریں",
    paymentTitle: "گاہک کی ادائیگی درج کریں",
    editPaymentTitle: "ادائیگی میں ترمیم",
    remaining: "باقی رقم:",
    paymentAmount: "ادائیگی کی رقم (روپے) *",
    paymentDate: "ادائیگی کی تاریخ *",
    paymentMethod: "ادائیگی کا طریقہ *",
    paymentNote: "ادائیگی کا نوٹ",
    phNote: "اختیاری نوٹ",
    savePayment: "ادائیگی محفوظ کریں",
    updatePayment: "ادائیگی اپ ڈیٹ کریں",
    summary: "کام کا مالی خلاصہ",
    workStatusLabel: "کام کی حالت",
    earned: "کمائی (مکمل شدہ کام)",
    paymentsReceivedLabel: "وصول شدہ ادائیگیاں",
    outstandingBalance: "باقی رقم",
    totalExpenses: "کل اخراجات",
    profit: "منافع (کمائی منفی اخراجات)",
    notes: "نوٹس",
    paymentHistory: "ادائیگیوں کی تفصیل",
    expenseHistory: "اخراجات کی تفصیل",
    noPayments: "ابھی کوئی ادائیگی درج نہیں۔",
    noExpenses: "ابھی کوئی خرچ درج نہیں۔",
    edit: "ترمیم",
    remove: "حذف کریں",
    jobCreated: "کام کامیابی سے درج ہو گیا۔",
    expenseUpdated: "خرچ کامیابی سے اپ ڈیٹ ہو گیا۔",
    expenseAdded: "خرچ کامیابی سے شامل ہو گیا۔",
    paymentUpdated: "ادائیگی کامیابی سے اپ ڈیٹ ہو گئی۔",
    paymentRecorded: "ادائیگی کامیابی سے درج ہو گئی۔",
    paymentDeleted: "ادائیگی حذف ہو گئی۔",
    expenseDeleted: "خرچ حذف ہو گیا۔",
    confirmPayment: "کیا {amount} کی یہ ادائیگی حذف کرنی ہے؟ کام کی باقی رقم دوبارہ بڑھ جائے گی۔",
    confirmExpense: "کیا {amount} کا یہ خرچ حذف کرنا ہے؟",
    genericError: "کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔",
    reminder: "یاد دہانی بھیجیں",
    reminderTitle: "گاہک کے لیے ادائیگی کی یاد دہانی",
    reminderHelp: "پیغام دیکھ لیں، چاہیں تو بدل لیں، پھر خود بھیجیں۔ کاریگر خود کوئی پیغام نہیں بھیجتا۔",
    reminderLang: "پیغام کی زبان",
    langUr: "اردو",
    langRoman: "رومن اردو",
    langEn: "انگریزی",
    openWhatsapp: "واٹس ایپ کھولیں",
    copyMessage: "پیغام کاپی کریں",
    copied: "پیغام کاپی ہو گیا۔",
    noPhone: "واٹس ایپ پر بھیجنے کے لیے اس کام میں درست موبائل نمبر (03XXXXXXXXX) شامل کریں۔ آپ پیغام کاپی پھر بھی کر سکتے ہیں۔",
    close: "بند کریں",
    work: { planned: "منصوبہ بند", in_progress: "جاری", completed: "مکمل", cancelled: "منسوخ" },
    pay: { unpaid: "غیر ادا شدہ", partial: "جزوی ادا", paid: "ادا شدہ", cancelled: "منسوخ" },
    method: { cash: "نقد", bank: "بینک ٹرانسفر", easypaisa: "ایزی پیسہ", jazzcash: "جاز کیش", other: "دیگر" },
    cat: { Materials: "سامان", Transport: "کرایہ / ٹرانسپورٹ", "Helper Wages": "مزدور کی اجرت", Tools: "اوزار", Food: "کھانا", Other: "دیگر" },
  },
};

// Known server messages, translated for Urdu mode
function translateServerError(message, isUrdu, fallback) {
  if (!isUrdu) return message || fallback;
  const text = message || "";
  const exceeds = text.match(/outstanding balance of Rs\. ([\d.,]+)/);
  if (exceeds) return `ادائیگی باقی رقم (Rs. ${exceeds[1]}) سے زیادہ ہے۔`;
  if (text.includes("before the job date")) return "ادائیگی کی تاریخ کام کی تاریخ سے پہلے نہیں ہو سکتی۔";
  if (text.includes("cancelled job")) return "منسوخ شدہ کام کی ادائیگی درج یا تبدیل نہیں ہو سکتی۔";
  if (text.includes("Agreed amount cannot be less")) return "طے شدہ رقم وصول شدہ ادائیگیوں سے کم نہیں ہو سکتی۔";
  if (text.includes("not found") || text.includes("Not Found")) return "ریکارڈ نہیں ملا۔";
  return fallback;
}

const emptyJob = {
  client_name: "",
  client_phone: "",
  trade_type: "",
  description: "",
  job_date: today(),
  agreed_amount: "",
  work_status: "planned",
  notes: "",
};

const emptyExpense = {
  category: "Materials",
  description: "",
  amount: "",
  expense_date: today(),
};

const emptyPayment = {
  amount: "",
  payment_date: today(),
  payment_method: "cash",
  note: "",
};

export default function Jobs() {
  const { isUrdu } = useLanguage();
  const t = isUrdu ? translations.ur : translations.en;
  const showError = (message) =>
    translateServerError(message, isUrdu, t.genericError);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState(emptyJob);

  const [expandedJob, setExpandedJob] = useState(null);
  const [activeForm, setActiveForm] = useState(null);
  const [expenseForm, setExpenseForm] = useState(emptyExpense);
  const [paymentForm, setPaymentForm] = useState(emptyPayment);
  const [details, setDetails] = useState({});
  const [reminder, setReminder] = useState(null);

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/jobs/");
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(showError(err.message));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  // Payment and expense history of one job (for View Details)
  async function loadDetails(jobId) {
    try {
      const data = await apiRequest(`/jobs/${jobId}`);
      setDetails((current) => ({
        ...current,
        [jobId]: {
          payments: data.payments || [],
          expenses: data.expenses || [],
        },
      }));
    } catch (err) {
      setError(showError(err.message));
    }
  }

  async function refreshJob(jobId) {
    await loadJobs();
    await loadDetails(jobId);
  }

  function startEditPayment(jobId, payment) {
    setExpandedJob(jobId);
    setPaymentForm({
      amount: String(payment.amount),
      payment_date: payment.payment_date,
      payment_method: payment.payment_method || "cash",
      note: payment.note || "",
    });
    setActiveForm({
      jobId,
      type: "payment",
      editId: payment.id,
      originalAmount: Number(payment.amount),
    });
    setError("");
    setSuccess("");
  }

  function startEditExpense(jobId, expense) {
    setExpandedJob(jobId);
    setExpenseForm({
      category: expense.category,
      description: expense.description || "",
      amount: String(expense.amount),
      expense_date: expense.expense_date,
    });
    setActiveForm({ jobId, type: "expense", editId: expense.id });
    setError("");
    setSuccess("");
  }

  async function deletePayment(jobId, payment) {
    if (
      !window.confirm(
        t.confirmPayment.replace("{amount}", money(payment.amount))
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/jobs/payments/${payment.id}`, { method: "DELETE" });
      setSuccess(t.paymentDeleted);
      await refreshJob(jobId);
    } catch (err) {
      setError(showError(err.message));
    }
  }

  async function deleteExpense(jobId, expense) {
    if (!window.confirm(t.confirmExpense.replace("{amount}", money(expense.amount)))) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/jobs/expenses/${expense.id}`, { method: "DELETE" });
      setSuccess(t.expenseDeleted);
      await refreshJob(jobId);
    } catch (err) {
      setError(showError(err.message));
    }
  }

  function updateJobField(event) {
    setJobForm({ ...jobForm, [event.target.name]: event.target.value });
  }

  async function createJob(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/jobs/", {
        method: "POST",
        body: JSON.stringify({
          ...jobForm,
          client_phone: jobForm.client_phone || null,
          description: jobForm.description || null,
          notes: jobForm.notes || null,
          agreed_amount: jobForm.agreed_amount,
        }),
      });

      setJobForm(emptyJob);
      setShowJobForm(false);
      setSuccess(t.jobCreated);
      await loadJobs();
    } catch (err) {
      setError(showError(err.message));
    } finally {
      setSaving(false);
    }
  }

  async function addExpense(event, jobId) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const editId = activeForm?.editId;

      await apiRequest(
        editId ? `/jobs/expenses/${editId}` : `/jobs/${jobId}/expenses`,
        {
          method: editId ? "PUT" : "POST",
          body: JSON.stringify({
            ...expenseForm,
            amount: expenseForm.amount,
            description: expenseForm.description || null,
          }),
        }
      );

      setExpenseForm(emptyExpense);
      setActiveForm(null);
      setSuccess(
        editId ? t.expenseUpdated : t.expenseAdded
      );
      await refreshJob(jobId);
    } catch (err) {
      setError(showError(err.message));
    } finally {
      setSaving(false);
    }
  }

  async function addPayment(event, jobId) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const editId = activeForm?.editId;

      await apiRequest(
        editId ? `/jobs/payments/${editId}` : `/jobs/${jobId}/payments`,
        {
          method: editId ? "PUT" : "POST",
          body: JSON.stringify({
            ...paymentForm,
            amount: paymentForm.amount,
            note: paymentForm.note || null,
          }),
        }
      );

      setPaymentForm(emptyPayment);
      setActiveForm(null);
      setSuccess(
        editId ? t.paymentUpdated : t.paymentRecorded
      );
      await refreshJob(jobId);
    } catch (err) {
      setError(showError(err.message));
    } finally {
      setSaving(false);
    }
  }

  function openReminder(job) {
    const language = isUrdu ? "ur" : "roman";
    setReminder((current) =>
      current?.jobId === job.id
        ? null
        : { jobId: job.id, language, text: buildReminder(job, language) }
    );
    setActiveForm(null);
    setError("");
    setSuccess("");
  }

  function changeReminderLanguage(job, language) {
    setReminder({ jobId: job.id, language, text: buildReminder(job, language) });
  }

  async function copyReminder() {
    try {
      await navigator.clipboard.writeText(reminder.text);
      setSuccess(t.copied);
    } catch {
      setError(t.genericError);
    }
  }

  function toggleForm(jobId, formType) {
    setReminder(null);
    setExpandedJob(jobId);
    setExpenseForm(emptyExpense);
    setPaymentForm(emptyPayment);
    setActiveForm((current) =>
      current?.jobId === jobId && current?.type === formType
        ? null
        : { jobId, type: formType }
    );
    setError("");
    setSuccess("");
  }

  const totalAgreed = jobs.reduce(
    (sum, job) => sum + Number(job.agreed_amount || 0),
    0
  );
  const totalReceived = jobs.reduce(
    (sum, job) => sum + Number(job.total_received || 0),
    0
  );
  const totalOutstanding = jobs.reduce(
    (sum, job) => sum + Number(job.outstanding_amount || 0),
    0
  );
  const totalExpenses = jobs.reduce(
    (sum, job) => sum + Number(job.total_expenses || 0),
    0
  );

  return (
    <div className="jobs-page" dir={isUrdu ? "rtl" : "ltr"}>
      <style>{`
        .jobs-page {
          color: #17251d;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
          font-family: inherit;
        }
        .jobs-page * { box-sizing: border-box; }
        .jobs-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }
        .jobs-header h1 { margin: 0 0 6px; font-size: 27px; }
        .jobs-muted { color: #718078; font-size: 14px; margin: 0; }
        .jobs-primary, .jobs-secondary, .jobs-small {
          border: 0;
          border-radius: 9px;
          padding: 11px 16px;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
        }
        .jobs-primary { background: #16834b; color: white; }
        .jobs-primary:disabled { opacity: .6; cursor: not-allowed; }
        .jobs-secondary { background: #eaf4ed; color: #176b40; }
        .jobs-small { padding: 8px 11px; background: #edf4ef; color: #176b40; }
        .jobs-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 24px;
        }
        .jobs-stat, .jobs-panel, .job-card {
          background: white;
          border: 1px solid #e3ebe5;
          border-radius: 13px;
        }
        .jobs-stat { padding: 17px; min-width: 0; }
        .jobs-stat span { display: block; color: #718078; font-size: 12px; margin-bottom: 9px; }
        .jobs-stat strong { font-size: 20px; overflow-wrap: anywhere; }
        .jobs-panel { padding: 20px; margin-bottom: 20px; }
        .jobs-panel h2 { font-size: 18px; margin: 0 0 17px; }
        .jobs-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        .jobs-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .jobs-field.full { grid-column: 1 / -1; }
        .jobs-field label { font-size: 13px; font-weight: 600; color: #405248; }
        .jobs-field input, .jobs-field select, .jobs-field textarea {
          width: 100%;
          border: 1px solid #d9e3dc;
          border-radius: 8px;
          padding: 11px 12px;
          font: inherit;
          font-size: 14px;
          background: white;
          color: #17251d;
        }
        .jobs-field textarea { min-height: 75px; resize: vertical; }
        .jobs-form-actions { display: flex; gap: 9px; margin-top: 17px; flex-wrap: wrap; }
        .jobs-list-heading { display: flex; align-items: center; justify-content: space-between; margin: 22px 0 13px; }
        .jobs-list-heading h2 { margin: 0; font-size: 19px; }
        .job-card { padding: 18px; margin-bottom: 13px; }
        .job-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
        .job-top h3 { margin: 0 0 5px; font-size: 17px; }
        .job-description { color: #718078; font-size: 13px; margin: 0; }
        .job-status { display: inline-block; border-radius: 20px; padding: 5px 10px; font-size: 11px; font-weight: 700; text-transform: capitalize; background: #edf4ef; color: #176b40; white-space: nowrap; }
        .job-status.partial { background: #fff4dd; color: #946300; }
        .job-status.unpaid { background: #fff0ed; color: #ad4937; }
        .job-status.paid { background: #e6f5eb; color: #176b40; }
        .job-status.cancelled { background: #f0eeee; color: #696969; }
        .job-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
          margin: 17px 0;
        }
        .job-metric { background: #f7faf8; padding: 11px; border-radius: 8px; min-width: 0; }
        .job-metric span { display: block; font-size: 11px; color: #718078; margin-bottom: 6px; }
        .job-metric strong { font-size: 14px; overflow-wrap: anywhere; }
        .job-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .job-details { border-top: 1px solid #e8eee9; margin-top: 16px; padding-top: 15px; }
        .job-details h4 { font-size: 14px; margin: 0 0 9px; }
        .job-detail-row { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; font-size: 13px; border-bottom: 1px solid #f0f3f1; }
        .job-detail-row span:first-child { color: #718078; }
        .job-inline-form { background: #f7faf8; padding: 16px; border-radius: 10px; margin-top: 14px; }
        .jobs-alert { padding: 12px 14px; border-radius: 9px; margin: 12px 0; font-size: 14px; }
        .jobs-error { background: #fff0ed; color: #a33d2c; }
        .jobs-success { background: #eaf7ee; color: #176b40; }
        .jobs-empty { text-align: center; padding: 35px 15px; color: #718078; background: white; border: 1px dashed #d5e0d8; border-radius: 12px; }
        @media(max-width: 800px) {
          .jobs-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .job-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media(max-width: 520px) {
          .jobs-page { padding: 14px; }
          .jobs-form-grid { grid-template-columns: 1fr; }
          .jobs-field.full { grid-column: auto; }
          .jobs-header h1 { font-size: 23px; }
          .jobs-stat strong { font-size: 17px; }
          .job-top { flex-direction: column; }
        }
      `}</style>

      <div className="jobs-header">
        <div>
          <h1>{t.title}</h1>
          <p className="jobs-muted">
            {t.subtitle}
          </p>
        </div>
        <button
          className="jobs-primary"
          onClick={() => {
            setShowJobForm((value) => !value);
            setError("");
            setSuccess("");
          }}
        >
          {showJobForm ? t.closeForm : t.addJob}
        </button>
      </div>

      {error && <div className="jobs-alert jobs-error">{error}</div>}
      {success && <div className="jobs-alert jobs-success">{success}</div>}

      <div className="jobs-stats">
        <div className="jobs-stat">
          <span>{t.totalAgreed}</span>
          <strong>{money(totalAgreed)}</strong>
        </div>
        <div className="jobs-stat">
          <span>{t.paymentsReceived}</span>
          <strong>{money(totalReceived)}</strong>
        </div>
        <div className="jobs-stat">
          <span>{t.outstanding}</span>
          <strong>{money(totalOutstanding)}</strong>
        </div>
        <div className="jobs-stat">
          <span>{t.jobExpenses}</span>
          <strong>{money(totalExpenses)}</strong>
        </div>
      </div>

      {showJobForm && (
        <section className="jobs-panel">
          <h2>{t.createJob}</h2>
          <form onSubmit={createJob}>
            <div className="jobs-form-grid">
              <div className="jobs-field">
                <label>{t.clientName}</label>
                <input
                  name="client_name"
                  value={jobForm.client_name}
                  onChange={updateJobField}
                  placeholder={t.phClient}
                  required
                />
              </div>

              <div className="jobs-field">
                <label>{t.clientPhone}</label>
                <input
                  name="client_phone"
                  value={jobForm.client_phone}
                  onChange={updateJobField}
                  placeholder="03XXXXXXXXX"
                />
              </div>

              <div className="jobs-field">
                <label>{t.tradeType}</label>
                <input
                  name="trade_type"
                  value={jobForm.trade_type}
                  onChange={updateJobField}
                  placeholder={t.phTrade}
                  required
                />
              </div>

              <div className="jobs-field">
                <label>{t.jobDate}</label>
                <input
                  type="date"
                  name="job_date"
                  value={jobForm.job_date}
                  onChange={updateJobField}
                  required
                />
              </div>

              <div className="jobs-field">
                <label>{t.agreedAmount}</label>
                <input
                  type="number"
                  name="agreed_amount"
                  value={jobForm.agreed_amount}
                  onChange={updateJobField}
                  min="0.01"
                  step="0.01"
                  placeholder="20000"
                  required
                />
              </div>

              <div className="jobs-field">
                <label>{t.workStatus}</label>
                <select
                  name="work_status"
                  value={jobForm.work_status}
                  onChange={updateJobField}
                >
                  <option value="planned">{t.work.planned}</option>
                  <option value="in_progress">{t.work.in_progress}</option>
                  <option value="completed">{t.work.completed}</option>
                  <option value="cancelled">{t.work.cancelled}</option>
                </select>
              </div>

              <div className="jobs-field full">
                <label>{t.workDescription}</label>
                <textarea
                  name="description"
                  value={jobForm.description}
                  onChange={updateJobField}
                  placeholder={t.phDescription}
                />
              </div>

              <div className="jobs-field full">
                <label>{t.additionalNotes}</label>
                <textarea
                  name="notes"
                  value={jobForm.notes}
                  onChange={updateJobField}
                  placeholder={t.phNotes}
                />
              </div>
            </div>

            <div className="jobs-form-actions">
              <button className="jobs-primary" type="submit" disabled={saving}>
                {saving ? t.saving : t.saveJob}
              </button>
              <button
                className="jobs-secondary"
                type="button"
                onClick={() => setShowJobForm(false)}
              >
                {t.cancel}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="jobs-list-heading">
        <h2>{t.yourJobs} ({jobs.length})</h2>
        <button className="jobs-secondary" onClick={loadJobs}>
          {t.refresh}
        </button>
      </div>

      {loading ? (
        <div className="jobs-empty">{t.loading}</div>
      ) : jobs.length === 0 ? (
        <div className="jobs-empty">
          <h3>{t.noJobs}</h3>
          <p>{t.noJobsText}</p>
        </div>
      ) : (
        jobs.map((job) => {
          const isExpanded = expandedJob === job.id;
          const isFormForJob = activeForm?.jobId === job.id;

          return (
            <article className="job-card" key={job.id}>
              <div className="job-top">
                <div>
                  <h3>{job.client_name}</h3>
                  <p className="job-description">
                    {job.trade_type} · {job.job_date}
                    {job.client_phone ? ` · ${job.client_phone}` : ""}
                  </p>
                  {job.description && (
                    <p className="job-description" style={{ marginTop: 7 }}>
                      {job.description}
                    </p>
                  )}
                </div>
                <span className={`job-status ${job.payment_status || ""}`}>
                  {t.pay[job.payment_status || "unpaid"] || job.payment_status}
                </span>
              </div>

              <div className="job-metrics">
                <div className="job-metric">
                  <span>{t.agreed}</span>
                  <strong>{money(job.agreed_amount)}</strong>
                </div>
                <div className="job-metric">
                  <span>{t.received}</span>
                  <strong>{money(job.total_received)}</strong>
                </div>
                <div className="job-metric">
                  <span>{t.outstanding}</span>
                  <strong>{money(job.outstanding_amount)}</strong>
                </div>
                <div className="job-metric">
                  <span>{t.expenses}</span>
                  <strong>{money(job.total_expenses)}</strong>
                </div>
              </div>

              <div className="job-actions">
                <button
                  className="jobs-small"
                  onClick={() => {
                    setExpandedJob(isExpanded ? null : job.id);
                    setActiveForm(null);
                    if (!isExpanded) loadDetails(job.id);
                  }}
                >
                  {isExpanded ? t.hideDetails : t.viewDetails}
                </button>
                <button
                  className="jobs-small"
                  onClick={() => {
                    toggleForm(job.id, "expense");
                    loadDetails(job.id);
                  }}
                >
                  {t.addExpense}
                </button>
                <button
                  className="jobs-small"
                  onClick={() => {
                    toggleForm(job.id, "payment");
                    loadDetails(job.id);
                  }}
                  disabled={Number(job.outstanding_amount || 0) <= 0 || job.work_status === "cancelled"}
                >
                  {t.recordPayment}
                </button>
                {Number(job.outstanding_amount || 0) > 0 &&
                  job.work_status !== "cancelled" && (
                    <button
                      className="jobs-small"
                      onClick={() => openReminder(job)}
                    >
                      {t.reminder}
                    </button>
                  )}
              </div>

              {isFormForJob && activeForm.type === "expense" && (
                <form
                  className="job-inline-form"
                  onSubmit={(event) => addExpense(event, job.id)}
                >
                  <h4>{activeForm.editId ? t.editExpenseTitle : t.addExpenseTitle}</h4>
                  <div className="jobs-form-grid">
                    <div className="jobs-field">
                      <label>{t.category}</label>
                      <select
                        value={expenseForm.category}
                        onChange={(event) =>
                          setExpenseForm({ ...expenseForm, category: event.target.value })
                        }
                      >
                        <option value="Materials">{t.cat["Materials"]}</option>
                        <option value="Transport">{t.cat["Transport"]}</option>
                        <option value="Helper Wages">{t.cat["Helper Wages"]}</option>
                        <option value="Tools">{t.cat["Tools"]}</option>
                        <option value="Food">{t.cat["Food"]}</option>
                        <option value="Other">{t.cat["Other"]}</option>
                      </select>
                    </div>
                    <div className="jobs-field">
                      <label>{t.amount}</label>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={expenseForm.amount}
                        onChange={(event) =>
                          setExpenseForm({ ...expenseForm, amount: event.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="jobs-field">
                      <label>{t.expenseDate}</label>
                      <input
                        type="date"
                        value={expenseForm.expense_date}
                        onChange={(event) =>
                          setExpenseForm({ ...expenseForm, expense_date: event.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="jobs-field">
                      <label>{t.description}</label>
                      <input
                        value={expenseForm.description}
                        onChange={(event) =>
                          setExpenseForm({ ...expenseForm, description: event.target.value })
                        }
                        placeholder={t.phExpense}
                      />
                    </div>
                  </div>
                  <div className="jobs-form-actions">
                    <button className="jobs-primary" disabled={saving}>
                      {saving
                        ? t.saving
                        : activeForm.editId
                        ? t.updateExpense
                        : t.saveExpense}
                    </button>
                    <button
                      type="button"
                      className="jobs-secondary"
                      onClick={() => setActiveForm(null)}
                    >
                      {t.cancel}
                    </button>
                  </div>
                </form>
              )}

              {isFormForJob && activeForm.type === "payment" && (
                <form
                  className="job-inline-form"
                  onSubmit={(event) => addPayment(event, job.id)}
                >
                  <h4>{activeForm.editId ? t.editPaymentTitle : t.paymentTitle}</h4>
                  <p className="jobs-muted">
                    {t.remaining}{" "}
                    {money(
                      Number(job.outstanding_amount || 0) +
                        Number(activeForm.originalAmount || 0)
                    )}
                  </p>
                  <div className="jobs-form-grid" style={{ marginTop: 12 }}>
                    <div className="jobs-field">
                      <label>{t.paymentAmount}</label>
                      <input
                        type="number"
                        min="0.01"
                        max={
                          Number(job.outstanding_amount || 0) +
                          Number(activeForm.originalAmount || 0)
                        }
                        step="0.01"
                        value={paymentForm.amount}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, amount: event.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="jobs-field">
                      <label>{t.paymentDate}</label>
                      <input
                        type="date"
                        value={paymentForm.payment_date}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, payment_date: event.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="jobs-field">
                      <label>{t.paymentMethod}</label>
                      <select
                        value={paymentForm.payment_method}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, payment_method: event.target.value })
                        }
                      >
                        <option value="cash">{t.method.cash}</option>
                        <option value="bank">{t.method.bank}</option>
                        <option value="easypaisa">{t.method.easypaisa}</option>
                        <option value="jazzcash">{t.method.jazzcash}</option>
                        <option value="other">{t.method.other}</option>
                      </select>
                    </div>
                    <div className="jobs-field">
                      <label>{t.paymentNote}</label>
                      <input
                        value={paymentForm.note}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, note: event.target.value })
                        }
                        placeholder={t.phNote}
                      />
                    </div>
                  </div>
                  <div className="jobs-form-actions">
                    <button className="jobs-primary" disabled={saving}>
                      {saving
                        ? t.saving
                        : activeForm.editId
                        ? t.updatePayment
                        : t.savePayment}
                    </button>
                    <button
                      type="button"
                      className="jobs-secondary"
                      onClick={() => setActiveForm(null)}
                    >
                      {t.cancel}
                    </button>
                  </div>
                </form>
              )}

              {reminder?.jobId === job.id && (
                <div className="job-inline-form">
                  <h4>{t.reminderTitle}</h4>
                  <p className="jobs-muted">{t.reminderHelp}</p>

                  <div className="jobs-field" style={{ marginTop: 12 }}>
                    <label>{t.reminderLang}</label>
                    <select
                      value={reminder.language}
                      onChange={(event) =>
                        changeReminderLanguage(job, event.target.value)
                      }
                    >
                      <option value="ur">{t.langUr}</option>
                      <option value="roman">{t.langRoman}</option>
                      <option value="en">{t.langEn}</option>
                    </select>
                  </div>

                  <div className="jobs-field" style={{ marginTop: 12 }}>
                    <textarea
                      rows={5}
                      value={reminder.text}
                      onChange={(event) =>
                        setReminder({ ...reminder, text: event.target.value })
                      }
                      dir={reminder.language === "ur" ? "rtl" : "ltr"}
                    />
                  </div>

                  {!whatsappLink(job.client_phone, "x") && (
                    <p className="jobs-muted" style={{ marginTop: 10 }}>
                      {t.noPhone}
                    </p>
                  )}

                  <div className="jobs-form-actions">
                    {whatsappLink(job.client_phone, "x") && (
                      <a
                        className="jobs-primary"
                        style={{ textDecoration: "none", display: "inline-block" }}
                        href={whatsappLink(job.client_phone, reminder.text)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.openWhatsapp}
                      </a>
                    )}
                    <button
                      type="button"
                      className="jobs-secondary"
                      onClick={copyReminder}
                    >
                      {t.copyMessage}
                    </button>
                    <button
                      type="button"
                      className="jobs-secondary"
                      onClick={() => setReminder(null)}
                    >
                      {t.close}
                    </button>
                  </div>
                </div>
              )}

              {isExpanded && (
                <div className="job-details">
                  <h4>{t.summary}</h4>
                  <div className="job-detail-row">
                    <span>{t.workStatusLabel}</span>
                    <strong>{t.work[job.work_status] || job.work_status}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>{t.earned}</span>
                    <strong>{money(job.earned)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>{t.paymentsReceivedLabel}</span>
                    <strong>{money(job.total_received)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>{t.outstandingBalance}</span>
                    <strong>{money(job.outstanding_amount)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>{t.totalExpenses}</span>
                    <strong>{money(job.total_expenses)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>{t.profit}</span>
                    <strong>{money(job.profit)}</strong>
                  </div>
                  {job.notes && (
                    <div className="job-detail-row">
                      <span>{t.notes}</span>
                      <strong>{job.notes}</strong>
                    </div>
                  )}

                  <h4 style={{ marginTop: 18 }}>{t.paymentHistory}</h4>
                  {(details[job.id]?.payments || []).length === 0 ? (
                    <p className="jobs-muted">{t.noPayments}</p>
                  ) : (
                    details[job.id].payments.map((payment) => (
                      <div className="job-detail-row" key={`p${payment.id}`}>
                        <span>
                          {payment.payment_date} · {t.method[payment.payment_method] || payment.payment_method}
                          {payment.note ? ` · ${payment.note}` : ""}
                        </span>
                        <strong>
                          {money(payment.amount)}{" "}
                          <button
                            type="button"
                            className="jobs-small"
                            onClick={() => startEditPayment(job.id, payment)}
                          >
                            {t.edit}
                          </button>{" "}
                          <button
                            type="button"
                            className="jobs-small"
                            style={{ color: "#b42318" }}
                            onClick={() => deletePayment(job.id, payment)}
                          >
                            {t.remove}
                          </button>
                        </strong>
                      </div>
                    ))
                  )}

                  <h4 style={{ marginTop: 18 }}>{t.expenseHistory}</h4>
                  {(details[job.id]?.expenses || []).length === 0 ? (
                    <p className="jobs-muted">{t.noExpenses}</p>
                  ) : (
                    details[job.id].expenses.map((expense) => (
                      <div className="job-detail-row" key={`e${expense.id}`}>
                        <span>
                          {expense.expense_date} · {t.cat[expense.category] || expense.category}
                          {expense.description ? ` · ${expense.description}` : ""}
                        </span>
                        <strong>
                          {money(expense.amount)}{" "}
                          <button
                            type="button"
                            className="jobs-small"
                            onClick={() => startEditExpense(job.id, expense)}
                          >
                            {t.edit}
                          </button>{" "}
                          <ReceiptControl
                            expense={expense}
                            isUrdu={isUrdu}
                            className="jobs-small"
                            onChanged={() => loadDetails(job.id)}
                          />{" "}
                          <button
                            type="button"
                            className="jobs-small"
                            style={{ color: "#b42318" }}
                            onClick={() => deleteExpense(job.id, expense)}
                          >
                            {t.remove}
                          </button>
                        </strong>
                      </div>
                    ))
                  )}
                </div>
              )}
            </article>
          );
        })
      )}
    </div>
  );
}
