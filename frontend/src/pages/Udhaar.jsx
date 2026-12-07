import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Plus,
  Search,
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Trash2,
  X,
  History,
  RefreshCw,
  HandCoins,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

import {
  getUdhaarRecords,
  getUdhaarSummary,
  createUdhaar,
  updateUdhaar,
  addUdhaarPayment,
  getUdhaarPayments,
  deleteUdhaar,
} from "../services/api";


const translations = {
  en: {
    title: "Udhaar Management",
    subtitle: "Manage customer credit and track repayments.",
    dupWarn:
      "This customer already owes {amount} on a job in Job Ledger. If this is the same money, do not add it here, or it will be counted twice.",
    jobNote:
      "Tip: record new work in Job Ledger. Use Udhaar only for older credit. Do not enter the same debt in both places, or it will be counted twice.",
    back: "Back",
    add: "Add Udhaar",
    totalDebt: "Total Debt",
    collected: "Total Collected",
    outstanding: "Outstanding Balance",
    records: "Total Records",
    search: "Search customers...",
    all: "All",
    pending: "Pending",
    partial: "Partially Paid",
    paid: "Paid",
    overdue: "Overdue",
    customer: "Customer Name",
    phone: "Phone Number",
    amount: "Total Amount (PKR)",
    description: "Description",
    recordDate: "Record Date",
    dueDate: "Due Date",
    optional: "Optional",
    save: "Save Record",
    update: "Update Record",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    payment: "Record Payment",
    history: "Payment History",
    remaining: "Remaining",
    paidAmount: "Amount Paid",
    paymentAmount: "Payment Amount (PKR)",
    paymentDate: "Payment Date",
    method: "Payment Method",
    cash: "Cash",
    bank: "Bank Transfer",
    wallet: "Digital Wallet",
    other: "Other",
    notes: "Notes",
    savePayment: "Save Payment",
    noRecords: "No Udhaar records found.",
    noPayments: "No payments recorded yet.",
    confirmDelete: "Are you sure you want to delete this record and its payment history?",
    loading: "Loading records...",
    error: "Something went wrong.",
    successCreate: "Udhaar record added successfully.",
    successUpdate: "Udhaar record updated successfully.",
    successPayment: "Payment recorded successfully.",
    successDelete: "Record deleted successfully.",
    invalidAmount: "Enter a valid amount.",
    dateError: "Due date cannot be before the record date.",
    paymentError: "Payment cannot exceed the remaining balance.",
    close: "Close",
    customerDetails: "Customer Details",
    actions: "Actions",
    noPhone: "No phone number",
    status: "Status",
    paymentFor: "Payment for",
    confirm: "Confirm",
    loadingHistory: "Loading payment history...",
    refresh: "Refresh",
  },
  ur: {
    title: "ادھار کا انتظام",
    subtitle: "گاہکوں کا ادھار اور وصول شدہ ادائیگیاں دیکھیں۔",
    dupWarn:
      "اس گاہک کے {amount} پہلے ہی جاب لیجر کے کسی کام پر باقی ہیں۔ اگر یہ وہی رقم ہے تو یہاں نہ لکھیں، ورنہ دو بار گنی جائے گی۔",
    jobNote:
      "مشورہ: نیا کام جاب لیجر میں درج کریں۔ ادھار صرف پرانے ادھار کے لیے استعمال کریں۔ ایک ہی رقم دونوں جگہ درج نہ کریں ورنہ دو بار شمار ہو گی۔",
    back: "واپس",
    add: "ادھار شامل کریں",
    totalDebt: "کل ادھار",
    collected: "کل وصول شدہ رقم",
    outstanding: "باقی رقم",
    records: "کل ریکارڈز",
    search: "گاہک تلاش کریں...",
    all: "تمام",
    pending: "باقی",
    partial: "جزوی ادائیگی",
    paid: "ادا شدہ",
    overdue: "واجب الادا",
    customer: "گاہک کا نام",
    phone: "فون نمبر",
    amount: "کل رقم (روپے)",
    description: "تفصیل",
    recordDate: "ریکارڈ کی تاریخ",
    dueDate: "ادائیگی کی آخری تاریخ",
    optional: "اختیاری",
    save: "ریکارڈ محفوظ کریں",
    update: "ریکارڈ اپ ڈیٹ کریں",
    cancel: "منسوخ",
    edit: "ترمیم",
    delete: "حذف",
    payment: "ادائیگی درج کریں",
    history: "ادائیگی کی تفصیل",
    remaining: "باقی رقم",
    paidAmount: "ادا شدہ رقم",
    paymentAmount: "ادائیگی کی رقم (روپے)",
    paymentDate: "ادائیگی کی تاریخ",
    method: "ادائیگی کا طریقہ",
    cash: "نقد",
    bank: "بینک",
    wallet: "ڈیجیٹل والٹ",
    other: "دیگر",
    notes: "نوٹس",
    savePayment: "ادائیگی محفوظ کریں",
    noRecords: "کوئی ادھار ریکارڈ موجود نہیں۔",
    noPayments: "ابھی کوئی ادائیگی درج نہیں ہوئی۔",
    confirmDelete: "کیا آپ یہ ریکارڈ اور اس کی ادائیگی کی تفصیل حذف کرنا چاہتے ہیں؟",
    loading: "ریکارڈ لوڈ ہو رہے ہیں...",
    error: "کوئی مسئلہ پیش آیا۔",
    successCreate: "ادھار ریکارڈ کامیابی سے شامل ہوگیا۔",
    successUpdate: "ادھار ریکارڈ اپ ڈیٹ ہوگیا۔",
    successPayment: "ادائیگی کامیابی سے درج ہوگئی۔",
    successDelete: "ریکارڈ حذف ہوگیا۔",
    invalidAmount: "درست رقم درج کریں۔",
    dateError: "آخری تاریخ ریکارڈ کی تاریخ سے پہلے نہیں ہوسکتی۔",
    paymentError: "ادائیگی باقی رقم سے زیادہ نہیں ہوسکتی۔",
    close: "بند کریں",
    customerDetails: "گاہک کی تفصیلات",
    actions: "عمل",
    noPhone: "فون نمبر موجود نہیں",
    status: "حیثیت",
    paymentFor: "ادائیگی برائے",
    confirm: "تصدیق کریں",
    loadingHistory: "ادائیگی کی تفصیل لوڈ ہو رہی ہے...",
    refresh: "ریفریش",
  },
};


const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};


const money = (value) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));


const emptyDebtForm = () => ({
  customer_name: "",
  customer_phone: "",
  amount: "",
  description: "",
  record_date: today(),
  due_date: "",
});


const emptyPaymentForm = () => ({
  amount: "",
  payment_date: today(),
  payment_method: "cash",
  notes: "",
});


export default function Udhaar({ onBack }) {
  const { language, isUrdu } = useLanguage();
  const t = translations[isUrdu || language === "ur" ? "ur" : "en"];

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [showDebtForm, setShowDebtForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [debtForm, setDebtForm] = useState(emptyDebtForm());

  const [paymentRecord, setPaymentRecord] = useState(null);
  const [paymentForm, setPaymentForm] = useState(emptyPaymentForm());

  const [historyRecord, setHistoryRecord] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [openJobs, setOpenJobs] = useState([]);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [recordsData, summaryData] = await Promise.all([
        getUdhaarRecords(),
        getUdhaarSummary(),
      ]);

      setRecords(Array.isArray(recordsData) ? recordsData : []);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setLoading(false);
    }
  };

  // Jobs that still have money owed, used to warn about double entry
  useEffect(() => {
    if (!showDebtForm || editingRecord) return;
    const token = localStorage.getItem("taxready_token");
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/jobs/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((jobs) =>
        setOpenJobs(
          (jobs || []).filter(
            (j) => j.work_status !== "cancelled" && Number(j.outstanding_amount) > 0
          )
        )
      )
      .catch(() => setOpenJobs([]));
  }, [showDebtForm, editingRecord]);

  const typedName = debtForm.customer_name.trim().toLowerCase();
  const duplicateJob =
    !editingRecord && typedName
      ? openJobs.find((j) => (j.client_name || "").trim().toLowerCase() === typedName)
      : null;

  useEffect(() => {
    loadData();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesStatus =
        filter === "all" || record.status === filter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        record.customer_name?.toLowerCase().includes(searchText) ||
        record.customer_phone?.toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [records, filter, search]);

  const openCreateForm = () => {
    setEditingRecord(null);
    setDebtForm(emptyDebtForm());
    setError("");
    setShowDebtForm(true);
  };

  const openEditForm = (record) => {
    setEditingRecord(record);
    setDebtForm({
      customer_name: record.customer_name || "",
      customer_phone: record.customer_phone || "",
      amount: String(record.amount),
      description: record.description || "",
      record_date: record.record_date,
      due_date: record.due_date || "",
    });
    setError("");
    setShowDebtForm(true);
  };

  const handleDebtSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const amount = Number(debtForm.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError(t.invalidAmount);
      return;
    }

    if (debtForm.due_date && debtForm.due_date < debtForm.record_date) {
      setError(t.dateError);
      return;
    }

    const payload = {
      customer_name: debtForm.customer_name.trim(),
      customer_phone: debtForm.customer_phone.trim() || null,
      amount: amount.toFixed(2),
      description: debtForm.description.trim() || null,
      record_date: debtForm.record_date,
      due_date: debtForm.due_date || null,
    };

    setSaving(true);

    try {
      if (editingRecord) {
        await updateUdhaar(editingRecord.id, payload);
        setNotice(t.successUpdate);
      } else {
        await createUdhaar(payload);
        setNotice(t.successCreate);
      }

      setShowDebtForm(false);
      setEditingRecord(null);
      await loadData();
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setSaving(false);
    }
  };

  const openPaymentForm = (record) => {
    setPaymentRecord(record);
    setPaymentForm(emptyPaymentForm());
    setError("");
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const amount = Number(paymentForm.amount);
    const remaining =
      Number(paymentRecord.amount) - Number(paymentRecord.amount_paid);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError(t.invalidAmount);
      return;
    }

    if (amount > remaining) {
      setError(t.paymentError);
      return;
    }

    const payload = {
      amount: amount.toFixed(2),
      payment_date: paymentForm.payment_date,
      payment_method: paymentForm.payment_method,
      notes: paymentForm.notes.trim() || null,
    };

    setSaving(true);

    try {
      await addUdhaarPayment(paymentRecord.id, payload);
      setPaymentRecord(null);
      setNotice(t.successPayment);
      await loadData();
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    if (!window.confirm(t.confirmDelete)) return;

    setError("");
    setNotice("");

    try {
      await deleteUdhaar(record.id);
      setNotice(t.successDelete);
      await loadData();
    } catch (err) {
      setError(err.message || t.error);
    }
  };

  const openHistory = async (record) => {
    setHistoryRecord(record);
    setPaymentHistory([]);
    setHistoryLoading(true);
    setError("");

    try {
      const result = await getUdhaarPayments(record.id);
      setPaymentHistory(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const statusLabel = (status) => {
    const labels = {
      pending: t.pending,
      partial: t.partial,
      paid: t.paid,
      overdue: t.overdue,
    };
    return labels[status] || status;
  };

  const statusClass = (status) => {
    if (status === "paid") return "ud-status-paid";
    if (status === "overdue") return "ud-status-overdue";
    if (status === "partial") return "ud-status-partial";
    return "ud-status-pending";
  };

  return (
    <div className="ud-page" dir={isUrdu ? "rtl" : "ltr"}>
      <style>{`
        .ud-page {
          min-height: calc(100vh - 66px);
          padding: 30px 5% 55px;
          background: #f6faf7;
          color: #183329;
          font-family: inherit;
        }
        .ud-container { max-width: 1250px; margin: auto; }
        .ud-top {
          display: flex; justify-content: space-between; align-items: center;
          gap: 16px; flex-wrap: wrap; margin-bottom: 26px;
        }
        .ud-heading { display:flex; align-items:center; gap:12px; }
        .ud-heading h1 { font-size: clamp(24px, 3vw, 32px); margin:0; font-weight:800; }
        .ud-heading p { color:#718078; margin:5px 0 0; font-size:14px; }
        .ud-icon {
          width:48px; height:48px; border-radius:15px; display:grid;
          place-items:center; color:#16834b; background:#e4f5e9;
        }
        .ud-btn {
          display:inline-flex; align-items:center; justify-content:center; gap:8px;
          border:0; border-radius:10px; padding:11px 16px; cursor:pointer;
          font-weight:700; font-size:14px; transition:.2s;
        }
        .ud-btn:disabled { opacity:.55; cursor:not-allowed; }
        .ud-primary { background:#16834b; color:white; }
        .ud-primary:hover { background:#106b3c; }
        .ud-secondary { background:white; color:#355246; border:1px solid #dce9df; }
        .ud-danger { background:#fff0ef; color:#c13b35; }
        .ud-summary {
          display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
          gap:15px; margin-bottom:25px;
        }
        .ud-card {
          background:white; border:1px solid #e4eee7; border-radius:15px;
          padding:19px; min-width:0;
        }
        .ud-card-top { display:flex; justify-content:space-between; gap:8px; align-items:center; }
        .ud-card-label { color:#718078; font-size:13px; font-weight:600; }
        .ud-card-value { font-size:clamp(18px,2.2vw,25px); font-weight:800; margin-top:12px; overflow-wrap:anywhere; }
        .ud-card-icon {
          width:38px; height:38px; display:grid; place-items:center;
          border-radius:11px; background:#e9f6ed; color:#16834b;
        }
        .ud-toolbar {
          display:flex; justify-content:space-between; gap:12px;
          flex-wrap:wrap; align-items:center; margin:25px 0 16px;
        }
        .ud-search {
          display:flex; align-items:center; gap:9px; background:white;
          border:1px solid #dce9df; border-radius:10px; padding:0 12px;
          min-width:min(100%,270px);
        }
        .ud-search input { border:0; outline:0; padding:12px 0; width:100%; background:transparent; color:#183329; }
        .ud-filters { display:flex; gap:7px; flex-wrap:wrap; }
        .ud-filter {
          border:1px solid #dce9df; border-radius:9px; padding:9px 12px;
          background:white; color:#52665b; cursor:pointer; font-size:13px; font-weight:700;
        }
        .ud-filter.active { background:#e5f5e9; color:#147c45; border-color:#b9dfc4; }
        .ud-table-wrap {
          background:white; border:1px solid #e4eee7; border-radius:15px;
          overflow-x:auto;
        }
        .ud-table { width:100%; border-collapse:collapse; min-width:850px; }
        .ud-table th {
          text-align:start; padding:15px 17px; background:#f8fbf8;
          color:#718078; font-size:12px; text-transform:uppercase; letter-spacing:.03em;
        }
        .ud-table td { padding:16px 17px; border-top:1px solid #edf2ee; font-size:13px; vertical-align:middle; }
        .ud-customer { font-weight:750; color:#234333; }
        .ud-muted { color:#829087; font-size:12px; margin-top:4px; }
        .ud-status {
          display:inline-flex; padding:5px 9px; border-radius:20px;
          font-size:11px; font-weight:800; white-space:nowrap;
        }
        .ud-status-paid { background:#e5f7eb; color:#16834b; }
        .ud-status-overdue { background:#fff0ef; color:#c13b35; }
        .ud-status-partial { background:#fff6df; color:#9a6a0b; }
        .ud-status-pending { background:#edf2f5; color:#526474; }
        .ud-actions { display:flex; gap:6px; align-items:center; }
        .ud-action {
          display:grid; place-items:center; width:33px; height:33px;
          border:1px solid #e2ebe4; background:white; border-radius:8px;
          color:#527060; cursor:pointer;
        }
        .ud-action:hover { background:#eff8f1; color:#16834b; }
        .ud-action.delete:hover { background:#fff0ef; color:#c13b35; }
        .ud-empty { text-align:center; padding:48px 20px; color:#829087; }
        .ud-alert { padding:12px 15px; border-radius:10px; margin:0 0 15px; font-size:13px; }
        .ud-alert.error { color:#a52d29; background:#fff0ef; border:1px solid #f4d2cf; }
        .ud-alert.success { color:#176b3d; background:#e8f7ec; border:1px solid #c8e8d0; }
        .ud-modal-backdrop {
          position:fixed; inset:0; z-index:1000; background:rgba(12,30,20,.48);
          display:flex; align-items:center; justify-content:center; padding:18px;
        }
        .ud-modal {
          width:min(100%,560px); max-height:90vh; overflow:auto;
          background:white; border-radius:17px; padding:24px;
          box-shadow:0 20px 70px rgba(0,0,0,.18);
        }
        .ud-modal-head { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:20px; }
        .ud-modal-head h2 { margin:0; font-size:21px; }
        .ud-close {
          width:34px; height:34px; border:0; border-radius:9px;
          background:#f0f5f1; color:#456052; cursor:pointer; display:grid; place-items:center;
        }
        .ud-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        .ud-field { display:flex; flex-direction:column; gap:7px; min-width:0; }
        .ud-field.full { grid-column:1/-1; }
        .ud-field label { color:#52665b; font-size:13px; font-weight:700; }
        .ud-field input, .ud-field textarea, .ud-field select {
          width:100%; box-sizing:border-box; border:1px solid #dce9df;
          border-radius:9px; padding:11px 12px; outline:none; background:white;
          color:#183329; font:inherit; font-size:14px;
        }
        .ud-field input:focus, .ud-field textarea:focus, .ud-field select:focus {
          border-color:#16834b; box-shadow:0 0 0 3px rgba(22,131,75,.1);
        }
        .ud-field textarea { min-height:78px; resize:vertical; }
        .ud-form-actions { display:flex; justify-content:flex-end; gap:9px; margin-top:20px; flex-wrap:wrap; }
        .ud-history-item {
          display:flex; justify-content:space-between; gap:15px; padding:14px 0;
          border-bottom:1px solid #edf2ee;
        }
        .ud-history-item:last-child { border-bottom:0; }
        @media(max-width:900px) { .ud-summary { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media(max-width:600px) {
          .ud-page { padding:22px 4% 40px; }
          .ud-summary { gap:9px; }
          .ud-card { padding:14px; }
          .ud-card-value { font-size:18px; }
          .ud-form-grid { grid-template-columns:1fr; }
          .ud-field.full { grid-column:auto; }
          .ud-modal { padding:19px; }
          .ud-toolbar { align-items:stretch; }
          .ud-search { min-width:0; }
        }
      `}</style>

      <div className="ud-container">
        <div className="ud-top">
          <div className="ud-heading">
            <div className="ud-icon"><HandCoins size={25} /></div>
            <div>
              <h1>{t.title}</h1>
              <p>{t.subtitle}</p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
            {onBack && (
              <button className="ud-btn ud-secondary" onClick={onBack}>
                <ArrowLeft size={16} /> {t.back}
              </button>
            )}
            <button className="ud-btn ud-secondary" onClick={loadData}>
              <RefreshCw size={15} /> {t.refresh}
            </button>
            <button className="ud-btn ud-primary" onClick={openCreateForm}>
              <Plus size={17} /> {t.add}
            </button>
          </div>
        </div>

        <div
          style={{
            background: "#fff8e6",
            border: "1px solid #f3dfa2",
            color: "#6b4e00",
            borderRadius: 12,
            padding: "11px 14px",
            marginBottom: 14,
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          {t.jobNote}
        </div>

        {error && <div className="ud-alert error">{error}</div>}
        {notice && <div className="ud-alert success">{notice}</div>}

        <div className="ud-summary">
          <div className="ud-card">
            <div className="ud-card-top">
              <span className="ud-card-label">{t.totalDebt}</span>
              <span className="ud-card-icon"><Wallet size={19} /></span>
            </div>
            <div className="ud-card-value">{money(summary?.total_debt)}</div>
          </div>

          <div className="ud-card">
            <div className="ud-card-top">
              <span className="ud-card-label">{t.collected}</span>
              <span className="ud-card-icon"><TrendingUp size={19} /></span>
            </div>
            <div className="ud-card-value">{money(summary?.total_collected)}</div>
          </div>

          <div className="ud-card">
            <div className="ud-card-top">
              <span className="ud-card-label">{t.outstanding}</span>
              <span className="ud-card-icon"><Clock size={19} /></span>
            </div>
            <div className="ud-card-value">{money(summary?.outstanding_amount)}</div>
          </div>

          <div className="ud-card">
            <div className="ud-card-top">
              <span className="ud-card-label">{t.records}</span>
              <span className="ud-card-icon"><CheckCircle2 size={19} /></span>
            </div>
            <div className="ud-card-value">{summary?.total_records ?? 0}</div>
            <div className="ud-muted">
              {t.pending}: {summary?.pending_count ?? 0} · {t.overdue}: {summary?.overdue_count ?? 0}
            </div>
          </div>
        </div>

        <div className="ud-toolbar">
          <div className="ud-search">
            <Search size={17} color="#829087" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.search}
            />
          </div>

          <div className="ud-filters">
            {[
              ["all", t.all],
              ["pending", t.pending],
              ["partial", t.partial],
              ["paid", t.paid],
              ["overdue", t.overdue],
            ].map(([value, label]) => (
              <button
                key={value}
                className={`ud-filter ${filter === value ? "active" : ""}`}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="ud-table-wrap">
          {loading ? (
            <div className="ud-empty">{t.loading}</div>
          ) : filteredRecords.length === 0 ? (
            <div className="ud-empty">
              <HandCoins size={34} style={{ marginBottom: 10, opacity: 0.55 }} />
              <div>{t.noRecords}</div>
            </div>
          ) : (
            <table className="ud-table">
              <thead>
                <tr>
                  <th>{t.customerDetails}</th>
                  <th>{t.amount}</th>
                  <th>{t.paidAmount}</th>
                  <th>{t.remaining}</th>
                  <th>{t.dueDate}</th>
                  <th>{t.status}</th>
                  <th>{t.actions}</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <div className="ud-customer">{record.customer_name}</div>
                      <div className="ud-muted">
                        {record.customer_phone || t.noPhone}
                      </div>
                    </td>
                    <td>{money(record.amount)}</td>
                    <td>{money(record.amount_paid)}</td>
                    <td style={{ fontWeight: 800, color: "#16834b" }}>
                      {money(record.remaining_amount)}
                    </td>
                    <td>{record.due_date || "—"}</td>
                    <td>
                      <span className={`ud-status ${statusClass(record.status)}`}>
                        {statusLabel(record.status)}
                      </span>
                    </td>
                    <td>
                      <div className="ud-actions">
                        {record.status !== "paid" && (
                          <button
                            className="ud-action"
                            title={t.payment}
                            onClick={() => openPaymentForm(record)}
                          >
                            <Wallet size={15} />
                          </button>
                        )}
                        <button
                          className="ud-action"
                          title={t.history}
                          onClick={() => openHistory(record)}
                        >
                          <History size={15} />
                        </button>
                        <button
                          className="ud-action"
                          title={t.edit}
                          onClick={() => openEditForm(record)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="ud-action delete"
                          title={t.delete}
                          onClick={() => handleDelete(record)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE / EDIT DEBT MODAL */}
      {showDebtForm && (
        <div className="ud-modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowDebtForm(false);
        }}>
          <div className="ud-modal">
            <div className="ud-modal-head">
              <h2>{editingRecord ? t.update : t.add}</h2>
              <button className="ud-close" onClick={() => setShowDebtForm(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleDebtSubmit}>
              <div className="ud-form-grid">
                <div className="ud-field full">
                  <label>{t.customer}</label>
                  <input
                    required
                    maxLength={150}
                    value={debtForm.customer_name}
                    onChange={(e) => setDebtForm({ ...debtForm, customer_name: e.target.value })}
                    placeholder={t.customer}
                  />
                  {duplicateJob && (
                    <p
                      role="alert"
                      data-testid="udhaar-dup-warning"
                      style={{ marginTop: 6, fontSize: 13, color: "#92400e", background: "#fffbeb", padding: "8px 10px", borderRadius: 8 }}
                    >
                      {t.dupWarn.replace(
                        "{amount}",
                        `Rs ${Number(duplicateJob.outstanding_amount).toLocaleString("en-PK")}`
                      )}
                    </p>
                  )}
                </div>

                <div className="ud-field full">
                  <label>{t.phone}</label>
                  <input
                    maxLength={30}
                    value={debtForm.customer_phone}
                    onChange={(e) => setDebtForm({ ...debtForm, customer_phone: e.target.value })}
                    placeholder={t.optional}
                  />
                </div>

                <div className="ud-field full">
                  <label>{t.amount}</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={debtForm.amount}
                    onChange={(e) => setDebtForm({ ...debtForm, amount: e.target.value })}
                    placeholder="e.g. 5000"
                  />
                </div>

                <div className="ud-field">
                  <label>{t.recordDate}</label>
                  <input
                    required
                    type="date"
                    value={debtForm.record_date}
                    onChange={(e) => setDebtForm({ ...debtForm, record_date: e.target.value })}
                  />
                </div>

                <div className="ud-field">
                  <label>{t.dueDate}</label>
                  <input
                    type="date"
                    value={debtForm.due_date}
                    onChange={(e) => setDebtForm({ ...debtForm, due_date: e.target.value })}
                  />
                </div>

                <div className="ud-field full">
                  <label>{t.description}</label>
                  <textarea
                    maxLength={2000}
                    value={debtForm.description}
                    onChange={(e) => setDebtForm({ ...debtForm, description: e.target.value })}
                    placeholder={t.optional}
                  />
                </div>
              </div>

              <div className="ud-form-actions">
                <button type="button" className="ud-btn ud-secondary" onClick={() => setShowDebtForm(false)}>
                  {t.cancel}
                </button>
                <button type="submit" className="ud-btn ud-primary" disabled={saving}>
                  {saving ? "..." : editingRecord ? t.update : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT MODAL */}
      {paymentRecord && (
        <div className="ud-modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setPaymentRecord(null);
        }}>
          <div className="ud-modal">
            <div className="ud-modal-head">
              <h2>{t.payment}</h2>
              <button className="ud-close" onClick={() => setPaymentRecord(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="ud-card" style={{ marginBottom: 18, padding: 15 }}>
              <div className="ud-card-label">{paymentRecord.customer_name}</div>
              <div style={{ marginTop: 8, fontWeight: 800 }}>
                {t.remaining}: {money(paymentRecord.remaining_amount)}
              </div>
            </div>

            <form onSubmit={handlePaymentSubmit}>
              <div className="ud-form-grid">
                <div className="ud-field full">
                  <label>{t.paymentAmount}</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={paymentRecord.remaining_amount}
                    step="0.01"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    placeholder="e.g. 2000"
                  />
                </div>

                <div className="ud-field">
                  <label>{t.paymentDate}</label>
                  <input
                    required
                    type="date"
                    value={paymentForm.payment_date}
                    onChange={(e) => setPaymentForm({ ...paymentForm, payment_date: e.target.value })}
                  />
                </div>

                <div className="ud-field">
                  <label>{t.method}</label>
                  <select
                    value={paymentForm.payment_method}
                    onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                  >
                    <option value="cash">{t.cash}</option>
                    <option value="bank">{t.bank}</option>
                    <option value="digital_wallet">{t.wallet}</option>
                    <option value="other">{t.other}</option>
                  </select>
                </div>

                <div className="ud-field full">
                  <label>{t.notes}</label>
                  <textarea
                    value={paymentForm.notes}
                    onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                    placeholder={t.optional}
                  />
                </div>
              </div>

              <div className="ud-form-actions">
                <button type="button" className="ud-btn ud-secondary" onClick={() => setPaymentRecord(null)}>
                  {t.cancel}
                </button>
                <button type="submit" className="ud-btn ud-primary" disabled={saving}>
                  {saving ? "..." : t.savePayment}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT HISTORY MODAL */}
      {historyRecord && (
        <div className="ud-modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setHistoryRecord(null);
        }}>
          <div className="ud-modal">
            <div className="ud-modal-head">
              <h2>{t.history}</h2>
              <button className="ud-close" onClick={() => setHistoryRecord(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="ud-card" style={{ marginBottom: 15, padding: 15 }}>
              <div className="ud-card-label">{historyRecord.customer_name}</div>
              <div style={{ fontWeight: 800, marginTop: 7 }}>
                {t.amount}: {money(historyRecord.amount)}
              </div>
              <div className="ud-muted">
                {t.paidAmount}: {money(historyRecord.amount_paid)} · {t.remaining}: {money(historyRecord.remaining_amount)}
              </div>
            </div>

            {historyLoading ? (
              <div className="ud-empty">{t.loadingHistory}</div>
            ) : paymentHistory.length === 0 ? (
              <div className="ud-empty">{t.noPayments}</div>
            ) : (
              paymentHistory.map((payment) => (
                <div className="ud-history-item" key={payment.id}>
                  <div>
                    <div className="ud-customer">{money(payment.amount)}</div>
                    <div className="ud-muted">
                      {payment.payment_date} · {payment.payment_method || t.other}
                    </div>
                    {payment.notes && <div className="ud-muted">{payment.notes}</div>}
                  </div>
                  <CheckCircle2 size={19} color="#16834b" />
                </div>
              ))
            )}

            <div className="ud-form-actions">
              <button className="ud-btn ud-secondary" onClick={() => setHistoryRecord(null)}>
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}