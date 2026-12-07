
import { useEffect, useState } from "react";
import {
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  ReceiptText,
  BarChart3,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getFinancialSummary,
  logoutUser,
} from "../services/api";

const translations = {
  en: {
    title: "Other Income & Expense Records",
    subtitle: "Manual records that are not linked to a job. Customer payments and job expenses are in Job Ledger and are already in the totals above.",
    income: "Income",
    expense: "Expense",
    all: "All transactions",
    add: "Add transaction",
    edit: "Edit transaction",
    amount: "Amount (PKR)",
    category: "Category",
    description: "Description / Notes",
    date: "Transaction date",
    payment: "Payment method",
    cash: "Cash",
    bank: "Bank transfer",
    digital: "Digital wallet",
    other: "Other",
    save: "Save transaction",
    update: "Update transaction",
    cancel: "Cancel",
    actions: "Actions",
    type: "Type",
    noRecords: "No transactions yet.",
    noRecordsHint: "Add your first income or expense record.",
    loading: "Loading transactions...",
    saving: "Saving...",
    success: "Transaction saved successfully.",
    updated: "Transaction updated successfully.",
    deleted: "Transaction deleted successfully.",
    confirmDelete: "Are you sure you want to delete this transaction?",
    failed: "Something went wrong. Please try again.",
    required: "Please fill in the amount, category and date.",
    invalidAmount: "Enter a valid amount greater than zero.",
    descriptionPlaceholder: "Enter details in English or Urdu...",
    categoryPlaceholder: "e.g. Plumbing work / دکان کا کرایہ",
    incomeTotal: "Manual income",
    expenseTotal: "Manual expenses",
    balance: "Manual net",
    logout: "Logout",
    selectType: "Select type",
    monthlyIncome: "This month's income",
    monthlyExpenses: "This month's expenses",
    monthlyBalance: "This month's balance",
    transactionCount: "Total records",
    financialOverview: "Financial Overview",
    incomeVsExpense: "Income vs. Expenses",
    recentTransactions: "Recent Transactions",
    incomeLabel: "Income",
    expenseLabel: "Expenses",
    summaryError: "Unable to load financial summary.",
    records: "records",
  },

  ur: {
    title: "دیگر آمدنی اور اخراجات کا ریکارڈ",
    subtitle: "وہ ریکارڈ جو کسی کام سے منسلک نہیں۔ گاہکوں کی ادائیگیاں اور کام کے اخراجات کام کے ریکارڈ میں ہیں اور اوپر کے کل میں شامل ہیں۔",
    income: "آمدنی",
    expense: "اخراجات",
    all: "تمام ریکارڈ",
    add: "نیا ریکارڈ شامل کریں",
    edit: "ریکارڈ میں ترمیم کریں",
    amount: "رقم (روپے)",
    category: "قسم",
    description: "تفصیل / نوٹس",
    date: "تاریخ",
    payment: "ادائیگی کا طریقہ",
    cash: "نقد",
    bank: "بینک ٹرانسفر",
    digital: "ڈیجیٹل والٹ",
    other: "دیگر",
    save: "ریکارڈ محفوظ کریں",
    update: "ریکارڈ اپ ڈیٹ کریں",
    cancel: "منسوخ کریں",
    actions: "عمل",
    type: "قسم",
    noRecords: "ابھی کوئی ریکارڈ موجود نہیں۔",
    noRecordsHint: "اپنی پہلی آمدنی یا اخراجات کا ریکارڈ شامل کریں۔",
    loading: "ریکارڈ لوڈ ہو رہا ہے...",
    saving: "محفوظ ہو رہا ہے...",
    success: "ریکارڈ کامیابی سے محفوظ ہو گیا۔",
    updated: "ریکارڈ کامیابی سے اپ ڈیٹ ہو گیا۔",
    deleted: "ریکارڈ حذف ہو گیا۔",
    confirmDelete: "کیا آپ واقعی یہ ریکارڈ حذف کرنا چاہتے ہیں؟",
    failed: "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔",
    required: "رقم، قسم اور تاریخ درج کریں۔",
    invalidAmount: "درست رقم درج کریں جو صفر سے زیادہ ہو۔",
    descriptionPlaceholder: "اردو یا انگریزی میں تفصیل لکھیں...",
    categoryPlaceholder: "مثلاً پلمبنگ کا کام یا دکان کا کرایہ",
    incomeTotal: "دستی آمدنی",
    expenseTotal: "دستی اخراجات",
    balance: "دستی خالص رقم",
    logout: "لاگ آؤٹ",
    selectType: "قسم منتخب کریں",
    monthlyIncome: "اس ماہ کی آمدنی",
    monthlyExpenses: "اس ماہ کے اخراجات",
    monthlyBalance: "اس ماہ کا بیلنس",
    transactionCount: "کل ریکارڈ",
    financialOverview: "مالی جائزہ",
    incomeVsExpense: "آمدنی اور اخراجات",
    recentTransactions: "حالیہ ریکارڈ",
    incomeLabel: "آمدنی",
    expenseLabel: "اخراجات",
    summaryError: "مالی خلاصہ لوڈ نہیں ہو سکا۔",
    records: "ریکارڈ",
  },
};

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const emptyForm = {
  transaction_type: "income",
  amount: "",
  category: "",
  description: "",
  transaction_date: getToday(),
  payment_method: "cash",
};

const emptySummary = {
  total_income: 0,
  total_expenses: 0,
  balance: 0,
  monthly_income: 0,
  monthly_expenses: 0,
  monthly_balance: 0,
  transaction_count: 0,
};

export default function Transactions({ onLogout }) {
  const { isUrdu } = useLanguage();
  const t = translations[isUrdu ? "ur" : "en"];

  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [summary, setSummary] = useState(emptySummary);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const direction = isUrdu ? "rtl" : "ltr";

  async function loadSummary() {
    setSummaryLoading(true);

    try {
      const data = await getFinancialSummary();
      setSummary({
        ...emptySummary,
        ...data,
      });
    } catch (err) {
      console.error("Financial summary error:", err);
      setError(t.summaryError);
    } finally {
      setSummaryLoading(false);
    }
  }

  async function loadTransactions(selectedFilter = filter) {
    setLoading(true);
    setError("");

    try {
      const data = await getTransactions(selectedFilter);
      setTransactions(data);
      await loadSummary();
    } catch (err) {
      setError(err.message || t.failed);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions(filter);
  }, [filter]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function startNewTransaction(type = "income") {
    setForm({
      ...emptyForm,
      transaction_type: type,
    });

    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function startEditing(transaction) {
    setForm({
      transaction_type: transaction.transaction_type,
      amount: String(transaction.amount),
      category: transaction.category,
      description: transaction.description || "",
      transaction_date: transaction.transaction_date,
      payment_method: transaction.payment_method || "cash",
    });

    setEditingId(transaction.id);
    setError("");
    setNotice("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.amount || !form.category.trim() || !form.transaction_date) {
      setError(t.required);
      return;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError(t.invalidAmount);
      return;
    }

    const payload = {
      ...form,
      amount: amount.toFixed(2),
      category: form.category.trim(),
      description: form.description.trim() || null,
    };

    setSaving(true);

    try {
      if (editingId) {
        await updateTransaction(editingId, payload);
        setNotice(t.updated);
      } else {
        await createTransaction(payload);
        setNotice(t.success);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await loadTransactions(filter);
    } catch (err) {
      setError(err.message || t.failed);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(transactionId) {
    if (!window.confirm(t.confirmDelete)) return;

    setError("");
    setNotice("");

    try {
      await deleteTransaction(transactionId);
      setNotice(t.deleted);
      await loadTransactions(filter);
    } catch (err) {
      setError(err.message || t.failed);
    }
  }

  function formatMoney(value) {
    return Number(value || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  const totalIncome = Number(summary.total_income || 0);
  const totalExpense = Number(summary.total_expenses || 0);
  const balance = Number(summary.balance || 0);

  const monthlyIncome = Number(summary.monthly_income || 0);
  const monthlyExpense = Number(summary.monthly_expenses || 0);
  const monthlyBalance = Number(summary.monthly_balance || 0);

  const transactionCount = Number(summary.transaction_count || 0);

  const largestMonthlyValue = Math.max(
    monthlyIncome,
    monthlyExpense,
    1
  );

  const incomeWidth = (monthlyIncome / largestMonthlyValue) * 100;
  const expenseWidth = (monthlyExpense / largestMonthlyValue) * 100;

  return (
    <main className="transactions-page" dir={direction}>
      <header className="transactions-header">
        <div className="transactions-brand">
          <div className="transactions-brand-icon">
            <Wallet size={25} />
          </div>

          <div>
            <h1>Karigar</h1>
            <p>{t.title}</p>
          </div>
        </div>

        <button
          className="transactions-logout"
          onClick={onLogout || logoutUser}
          type="button"
        >
          {t.logout}
        </button>
      </header>

      <section className="transactions-content">
        <div className="transactions-heading">
          <div>
            <h2>{t.title}</h2>
            <p>{t.subtitle}</p>
          </div>

          <button
            className="transaction-add-button"
            onClick={() => startNewTransaction()}
            type="button"
          >
            <Plus size={18} />
            {t.add}
          </button>
        </div>

        {/* Overall Financial Summary */}
        <section className="transaction-summary">
          <div className="summary-card">
            <div className="summary-icon income-icon">
              <TrendingUp size={21} />
            </div>

            <p>{t.incomeTotal}</p>

            <h3>
              {summaryLoading ? "..." : `Rs. ${formatMoney(totalIncome)}`}
            </h3>
          </div>

          <div className="summary-card">
            <div className="summary-icon expense-icon">
              <TrendingDown size={21} />
            </div>

            <p>{t.expenseTotal}</p>

            <h3>
              {summaryLoading ? "..." : `Rs. ${formatMoney(totalExpense)}`}
            </h3>
          </div>

          <div className="summary-card">
            <div className="summary-icon balance-icon">
              <Wallet size={21} />
            </div>

            <p>{t.balance}</p>

            <h3>
              {summaryLoading ? "..." : `Rs. ${formatMoney(balance)}`}
            </h3>
          </div>
        </section>

        {/* Monthly Financial Overview */}
        <section className="financial-overview">
          <div className="overview-heading">
            <div className="overview-title">
              <BarChart3 size={21} />
              <h3>{t.financialOverview}</h3>
            </div>
          </div>

          <div className="monthly-summary-grid">
            <div className="monthly-summary-card">
              <p>{t.monthlyIncome}</p>
              <h3>
                {summaryLoading ? "..." : `Rs. ${formatMoney(monthlyIncome)}`}
              </h3>
              <span className="monthly-income-label">
                {t.incomeLabel}
              </span>
            </div>

            <div className="monthly-summary-card">
              <p>{t.monthlyExpenses}</p>
              <h3>
                {summaryLoading ? "..." : `Rs. ${formatMoney(monthlyExpense)}`}
              </h3>
              <span className="monthly-expense-label">
                {t.expenseLabel}
              </span>
            </div>

            <div className="monthly-summary-card">
              <p>{t.monthlyBalance}</p>
              <h3>
                {summaryLoading ? "..." : `Rs. ${formatMoney(monthlyBalance)}`}
              </h3>
              <span className="monthly-balance-label">
                {t.balance}
              </span>
            </div>

            <div className="monthly-summary-card">
              <p>{t.transactionCount}</p>
              <h3>
                {summaryLoading ? "..." : transactionCount}
              </h3>
              <span className="monthly-count-label">
                <ReceiptText size={15} />
                {t.records}
              </span>
            </div>
          </div>

          {/* Income and Expense Chart */}
          <div className="income-expense-chart">
            <h4>{t.incomeVsExpense}</h4>

            {summaryLoading ? (
              <p>{t.loading}</p>
            ) : (
              <div className="chart-bars">
                <div className="chart-item">
                  <div className="chart-label">
                    <span>{t.incomeLabel}</span>
                    <strong>Rs. {formatMoney(monthlyIncome)}</strong>
                  </div>

                  <div className="chart-track">
                    <div
                      className="chart-fill chart-income-fill"
                      style={{ width: `${incomeWidth}%` }}
                    />
                  </div>
                </div>

                <div className="chart-item">
                  <div className="chart-label">
                    <span>{t.expenseLabel}</span>
                    <strong>Rs. {formatMoney(monthlyExpense)}</strong>
                  </div>

                  <div className="chart-track">
                    <div
                      className="chart-fill chart-expense-fill"
                      style={{ width: `${expenseWidth}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {error && (
          <div className="transaction-alert error">
            {error}
          </div>
        )}

        {notice && (
          <div className="transaction-alert success">
            {notice}
          </div>
        )}

        {/* Add / Edit Form */}
        {showForm && (
          <section className="transaction-form-card">
            <div className="transaction-form-heading">
              <h3>{editingId ? t.edit : t.add}</h3>

              <button
                type="button"
                className="transaction-close"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(emptyForm);
                  setError("");
                }}
                aria-label={t.cancel}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="transaction-field">
                <label>{t.type}</label>

                <div className="transaction-type-options">
                  <button
                    type="button"
                    className={
                      form.transaction_type === "income"
                        ? "type-option selected income-selected"
                        : "type-option"
                    }
                    onClick={() =>
                      setForm({ ...form, transaction_type: "income" })
                    }
                  >
                    <TrendingUp size={17} />
                    {t.income}
                  </button>

                  <button
                    type="button"
                    className={
                      form.transaction_type === "expense"
                        ? "type-option selected expense-selected"
                        : "type-option"
                    }
                    onClick={() =>
                      setForm({ ...form, transaction_type: "expense" })
                    }
                  >
                    <TrendingDown size={17} />
                    {t.expense}
                  </button>
                </div>
              </div>

              <div className="transaction-form-grid">
                <div className="transaction-field">
                  <label htmlFor="transaction-amount">{t.amount}</label>
                  <input
                    id="transaction-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="15000"
                    required
                  />
                </div>

                <div className="transaction-field">
                  <label htmlFor="transaction-category">{t.category}</label>
                  <input
                    id="transaction-category"
                    name="category"
                    type="text"
                    maxLength="100"
                    value={form.category}
                    onChange={handleChange}
                    placeholder={t.categoryPlaceholder}
                    required
                  />
                </div>

                <div className="transaction-field">
                  <label htmlFor="transaction-date">{t.date}</label>
                  <input
                    id="transaction-date"
                    name="transaction_date"
                    type="date"
                    value={form.transaction_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="transaction-field">
                  <label htmlFor="transaction-payment">{t.payment}</label>
                  <select
                    id="transaction-payment"
                    name="payment_method"
                    value={form.payment_method}
                    onChange={handleChange}
                  >
                    <option value="cash">{t.cash}</option>
                    <option value="bank">{t.bank}</option>
                    <option value="digital_wallet">{t.digital}</option>
                    <option value="other">{t.other}</option>
                  </select>
                </div>
              </div>

              <div className="transaction-field">
                <label htmlFor="transaction-description">
                  {t.description}
                </label>

                <textarea
                  id="transaction-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder={t.descriptionPlaceholder}
                  rows="3"
                  maxLength="2000"
                />
              </div>

              <div className="transaction-form-actions">
                <button
                  type="button"
                  className="transaction-cancel-button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  {t.cancel}
                </button>

                <button
                  type="submit"
                  className="transaction-save-button"
                  disabled={saving}
                >
                  {saving ? t.saving : editingId ? t.update : t.save}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Transaction List */}
        <section className="transaction-list-card">
          <div className="transaction-list-heading">
            <div>
              <h3>{t.recentTransactions}</h3>
              <p>
                {transactions.length} {t.records}
              </p>
            </div>

            <div className="transaction-filters">
              <button
                type="button"
                className={filter === "" ? "filter-active" : ""}
                onClick={() => setFilter("")}
              >
                {t.all}
              </button>

              <button
                type="button"
                className={filter === "income" ? "filter-active" : ""}
                onClick={() => setFilter("income")}
              >
                {t.income}
              </button>

              <button
                type="button"
                className={filter === "expense" ? "filter-active" : ""}
                onClick={() => setFilter("expense")}
              >
                {t.expense}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="transaction-empty">
              <RefreshCw size={25} />
              <p>{t.loading}</p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="transaction-empty">
              <ReceiptText size={35} />
              <h4>{t.noRecords}</h4>
              <p>{t.noRecordsHint}</p>

              <button
                className="transaction-add-button"
                onClick={() => startNewTransaction()}
                type="button"
              >
                <Plus size={17} />
                {t.add}
              </button>
            </div>
          ) : (
            <div className="transaction-table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>{t.date}</th>
                    <th>{t.category}</th>
                    <th>{t.type}</th>
                    <th>{t.amount}</th>
                    <th>{t.actions}</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{transaction.transaction_date}</td>

                      <td>
                        <strong>{transaction.category}</strong>
                        {transaction.description && (
                          <small>{transaction.description}</small>
                        )}
                      </td>

                      <td>
                        <span
                          className={
                            transaction.transaction_type === "income"
                              ? "transaction-badge income-badge"
                              : "transaction-badge expense-badge"
                          }
                        >
                          {transaction.transaction_type === "income"
                            ? t.income
                            : t.expense}
                        </span>
                      </td>

                      <td
                        className={
                          transaction.transaction_type === "income"
                            ? "income-amount"
                            : "expense-amount"
                        }
                      >
                        Rs. {formatMoney(transaction.amount)}
                      </td>

                      <td>
                        <div className="transaction-row-actions">
                          <button
                            type="button"
                            onClick={() => startEditing(transaction)}
                            aria-label={t.edit}
                            title={t.edit}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(transaction.id)}
                            aria-label={t.cancel}
                            title={t.cancel}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
