
import { useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Wallet,
  Receipt,
  CalendarDays,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import ReceiptControl from "../components/ReceiptControl";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const categories = [
  { value: "Transport", en: "Transport", ur: "آمدورفت" },
  { value: "Tools", en: "Tools", ur: "اوزار" },
  { value: "Utilities", en: "Utilities", ur: "بجلی، گیس اور پانی" },
  { value: "Rent", en: "Rent", ur: "کرایہ" },
  { value: "Mobile", en: "Mobile", ur: "موبائل اور انٹرنیٹ" },
  { value: "Repairs", en: "Repairs", ur: "مرمت" },
  { value: "Helper Wages", en: "Helper Wages", ur: "مزدور کی اجرت" },
  { value: "Other", en: "Other", ur: "دیگر" },
];

function BusinessExpenses() {
  const { isUrdu } = useLanguage();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    category: "Transport",
    description: "",
    amount: "",
    expense_date: new Date().toISOString().split("T")[0],
  });

  const text = {
    title: isUrdu ? "کاروباری اخراجات" : "Business Expenses",
    subtitle: isUrdu
      ? "اپنے کام اور کاروبار کے تمام اخراجات کا ریکارڈ رکھیں۔"
      : "Keep a record of all your work and business expenses.",
    total: isUrdu ? "کل کاروباری اخراجات" : "Total Business Expenses",
    addTitle: isUrdu ? "نیا خرچ درج کریں" : "Record a New Expense",
    category: isUrdu ? "خرچ کی قسم" : "Expense Category",
    description: isUrdu ? "تفصیل" : "Description",
    descriptionPlaceholder: isUrdu
      ? "مثلاً کام پر جانے کے لیے پیٹرول"
      : "e.g. Fuel for customer visits",
    amount: isUrdu ? "رقم (روپے)" : "Amount (PKR)",
    date: isUrdu ? "خرچ کی تاریخ" : "Expense Date",
    save: isUrdu ? "خرچ محفوظ کریں" : "Save Expense",
    saving: isUrdu ? "محفوظ کیا جا رہا ہے..." : "Saving...",
    history: isUrdu ? "اخراجات کی تفصیل" : "Expense History",
    refresh: isUrdu ? "دوبارہ لوڈ کریں" : "Refresh",
    noExpenses: isUrdu
      ? "ابھی تک کوئی کاروباری خرچ درج نہیں کیا گیا۔"
      : "No business expenses recorded yet.",
    loading: isUrdu ? "اخراجات لوڈ ہو رہے ہیں..." : "Loading expenses...",
    required: isUrdu
      ? "براہ کرم رقم اور تفصیل درج کریں۔"
      : "Please enter an amount and description.",
    invalidAmount: isUrdu
      ? "رقم صفر سے زیادہ ہونی چاہیے۔"
      : "Amount must be greater than zero.",
    saveSuccess: isUrdu
      ? "خرچ کامیابی سے محفوظ ہو گیا۔"
      : "Expense saved successfully.",
    loadError: isUrdu
      ? "اخراجات لوڈ نہیں ہو سکے۔"
      : "Could not load expenses.",
    saveError: isUrdu
      ? "خرچ محفوظ نہیں ہو سکا۔"
      : "Could not save expense.",
    edit: isUrdu ? "ترمیم" : "Edit",
    remove: isUrdu ? "حذف کریں" : "Delete",
    update: isUrdu ? "خرچ اپ ڈیٹ کریں" : "Update Expense",
    cancel: isUrdu ? "منسوخ کریں" : "Cancel",
    editTitle: isUrdu ? "خرچ میں ترمیم کریں" : "Edit Expense",
    confirmDelete: isUrdu
      ? "کیا آپ یہ خرچ حذف کرنا چاہتے ہیں؟"
      : "Delete this expense?",
    updateSuccess: isUrdu
      ? "خرچ کامیابی سے اپ ڈیٹ ہو گیا۔"
      : "Expense updated successfully.",
    deleteSuccess: isUrdu ? "خرچ حذف ہو گیا۔" : "Expense deleted.",
    deleteError: isUrdu
      ? "خرچ حذف نہیں ہو سکا۔"
      : "Could not delete expense.",
  };

  const getToken = () => localStorage.getItem("taxready_token");

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-PK");

  const getCategoryLabel = (value) => {
    const category = categories.find((item) => item.value === value);
    return category ? (isUrdu ? category.ur : category.en) : value;
  };

  const loadExpenses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/expenses/standalone`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      if (!response.ok) throw new Error("LOAD_FAILED");

      const data = await response.json();
      setExpenses(data);
    } catch {
      setError(text.loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.description.trim() || !form.amount) {
      setError(text.required);
      return;
    }

    if (Number(form.amount) <= 0) {
      setError(text.invalidAmount);
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `${API_BASE_URL}/jobs/expenses/${editingId}`
          : `${API_BASE_URL}/jobs/expenses/standalone`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            category: form.category,
            description: form.description.trim(),
            amount: Number(form.amount),
            expense_date: form.expense_date,
          }),
        }
      );

      if (!response.ok) throw new Error("SAVE_FAILED");

      setForm({
        category: "Transport",
        description: "",
        amount: "",
        expense_date: new Date().toISOString().split("T")[0],
      });

      setSuccess(editingId ? text.updateSuccess : text.saveSuccess);
      setEditingId(null);
      await loadExpenses();
    } catch {
      setError(text.saveError);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (expense) => {
    setEditingId(expense.id);
    setError("");
    setSuccess("");
    setForm({
      category: expense.category,
      description: expense.description || "",
      amount: String(expense.amount),
      expense_date: expense.expense_date,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      category: "Transport",
      description: "",
      amount: "",
      expense_date: new Date().toISOString().split("T")[0],
    });
  };

  const deleteExpense = async (expense) => {
    if (!window.confirm(text.confirmDelete)) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/expenses/${expense.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${getToken()}` },
        }
      );

      if (!response.ok) throw new Error("DELETE_FAILED");

      if (editingId === expense.id) cancelEdit();
      setSuccess(text.deleteSuccess);
      await loadExpenses();
    } catch {
      setError(text.deleteError);
    }
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  return (
    <div
      dir={isUrdu ? "rtl" : "ltr"}
      style={{
        padding: "24px",
        maxWidth: "1500px",
        margin: "0 auto",
        color: "#173b2b",
      }}
    >
      {/* Page Heading */}
      <div style={styles.heading}>
        <h1 style={styles.title}>{text.title}</h1>
        <p style={styles.subtitle}>{text.subtitle}</p>
      </div>

      {/* Total Expenses */}
      <div style={styles.card}>
        <div style={styles.mutedText}>
          <Wallet
            size={19}
            style={{ display: "inline", verticalAlign: "middle", marginInlineEnd: "8px" }}
          />
          {text.total}
        </div>

        <div style={styles.totalAmount}>
          Rs. {formatAmount(totalExpenses)}
        </div>
      </div>

      {/* Add Expense */}
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.sectionTitle}>
          {editingId ? text.editTitle : text.addTitle}
        </h2>

        <div style={styles.formGrid}>
          <div>
            <label style={styles.label}>{text.category}</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              style={styles.input}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {isUrdu ? category.ur : category.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={styles.label}>{text.amount}</label>
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="1500"
              style={styles.input}
              required
            />
          </div>

          <div>
            <label style={styles.label}>{text.date}</label>
            <input
              type="date"
              name="expense_date"
              value={form.expense_date}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div>
            <label style={styles.label}>{text.description}</label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder={text.descriptionPlaceholder}
              style={styles.input}
              required
            />
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}
        {success && <p style={styles.success}>{success}</p>}

        <button type="submit" disabled={saving} style={styles.primaryButton}>
          <Plus size={17} />
          {saving ? text.saving : editingId ? text.update : text.save}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            style={{ ...styles.secondaryButton, marginInlineStart: "10px" }}
          >
            {text.cancel}
          </button>
        )}
      </form>

      {/* Expense History */}
      <div style={styles.card}>
        <div style={styles.historyHeader}>
          <h2 style={styles.sectionTitle}>{text.history}</h2>

          <button
            type="button"
            onClick={loadExpenses}
            disabled={loading}
            style={styles.secondaryButton}
          >
            <RefreshCw size={15} />
            {text.refresh}
          </button>
        </div>

        {loading ? (
          <p style={styles.mutedText}>{text.loading}</p>
        ) : expenses.length === 0 ? (
          <p style={styles.mutedText}>{text.noExpenses}</p>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {expenses.map((expense) => (
              <div key={expense.id} style={styles.expenseRow}>
                <div>
                  <strong>{getCategoryLabel(expense.category)}</strong>

                  <p style={styles.expenseDescription}>
                    {expense.description}
                  </p>

                  <small style={styles.mutedText}>
                    <CalendarDays
                      size={13}
                      style={{
                        display: "inline",
                        verticalAlign: "middle",
                        marginInlineEnd: "5px",
                      }}
                    />
                    {expense.expense_date}
                  </small>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <strong style={styles.expenseAmount}>
                    Rs. {formatAmount(expense.amount)}
                  </strong>

                  <button
                    type="button"
                    onClick={() => startEdit(expense)}
                    style={styles.secondaryButton}
                  >
                    {text.edit}
                  </button>

                  <ReceiptControl
                    expense={expense}
                    isUrdu={isUrdu}
                    buttonStyle={styles.secondaryButton}
                    onChanged={loadExpenses}
                  />

                  <button
                    type="button"
                    onClick={() => deleteExpense(expense)}
                    style={{
                      ...styles.secondaryButton,
                      color: "#b42318",
                      borderColor: "#f3c9c4",
                    }}
                  >
                    {text.remove}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  heading: {
    marginBottom: "28px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#173b2b",
    margin: 0,
  },
  subtitle: {
    color: "#718477",
    marginTop: "8px",
    fontSize: "14px",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e0ebe3",
    borderRadius: "20px",
    padding: "26px",
    marginBottom: "22px",
    boxShadow: "0 3px 12px rgba(30, 80, 50, 0.035)",
  },
  mutedText: {
    color: "#718477",
    fontSize: "14px",
  },
  totalAmount: {
    color: "#278451",
    fontSize: "30px",
    fontWeight: "700",
    marginTop: "10px",
  },
  sectionTitle: {
    fontSize: "19px",
    fontWeight: "700",
    color: "#173b2b",
    margin: 0,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginTop: "22px",
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: "600",
    color: "#365c45",
    marginBottom: "9px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    border: "1px solid #d8e7dc",
    borderRadius: "11px",
    background: "#ffffff",
    color: "#173b2b",
    fontSize: "14px",
    outlineColor: "#278451",
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    marginTop: "22px",
    padding: "13px 20px",
    background: "#278451",
    color: "#ffffff",
    border: "none",
    borderRadius: "11px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    padding: "10px 14px",
    background: "#ffffff",
    color: "#278451",
    border: "1px solid #d8e7dc",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
  },
  historyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "22px",
  },
  expenseRow: {
    border: "1px solid #e0ebe3",
    borderRadius: "12px",
    padding: "17px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    background: "#ffffff",
    color: "#173b2b",
  },
  expenseDescription: {
    color: "#718477",
    marginTop: "5px",
    marginBottom: "7px",
    fontSize: "14px",
  },
  expenseAmount: {
    fontSize: "18px",
    color: "#278451",
  },
  error: {
    color: "#c0392b",
    marginTop: "14px",
    fontSize: "14px",
  },
  success: {
    color: "#278451",
    marginTop: "14px",
    fontSize: "14px",
  },
};

export default BusinessExpenses;
