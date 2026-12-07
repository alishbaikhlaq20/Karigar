import { useRef, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const text = {
  en: {
    attach: "Attach receipt",
    view: "View receipt",
    remove: "Remove receipt",
    uploading: "Uploading...",
    confirmRemove: "Remove this receipt?",
    failed: "Could not update the receipt. Use a PDF, JPG or PNG under 5 MB.",
  },
  ur: {
    attach: "رسید لگائیں",
    view: "رسید دیکھیں",
    remove: "رسید ہٹائیں",
    uploading: "اپ لوڈ ہو رہا ہے...",
    confirmRemove: "کیا یہ رسید ہٹانی ہے؟",
    failed: "رسید اپ ڈیٹ نہیں ہو سکی۔ 5 MB سے چھوٹی PDF، JPG یا PNG فائل استعمال کریں۔",
  },
};

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem("taxready_token")}` };
}

/**
 * Attach / view / remove the receipt of one expense.
 * Props: expense, isUrdu, onChanged() to reload the list, className, buttonStyle.
 */
export default function ReceiptControl({ expense, isUrdu, onChanged, className, buttonStyle }) {
  const t = isUrdu ? text.ur : text.en;
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const url = `${API_BASE_URL}/jobs/expenses/${expense.id}/receipt`;

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(url, { method: "POST", headers: authHeader(), body: form });
      if (!res.ok) throw new Error("upload");
      onChanged?.();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  async function view() {
    // open the tab first so the browser does not block it as a popup
    const win = window.open("", "_blank");
    try {
      const res = await fetch(url, { headers: authHeader() });
      if (!res.ok) throw new Error("view");
      const blobUrl = URL.createObjectURL(await res.blob());
      if (win) win.location.href = blobUrl;
    } catch {
      if (win) win.close();
      setError(t.failed);
    }
  }

  async function remove() {
    if (!window.confirm(t.confirmRemove)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, { method: "DELETE", headers: authHeader() });
      if (!res.ok) throw new Error("remove");
      onChanged?.();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,image/*,application/pdf"
        onChange={upload}
        style={{ display: "none" }}
        data-testid="receipt-input"
      />
      {expense.receipt_filename ? (
        <>
          <button type="button" className={className} style={buttonStyle} onClick={view}>
            {t.view}
          </button>
          <button type="button" className={className} style={buttonStyle} onClick={remove} disabled={busy}>
            {t.remove}
          </button>
        </>
      ) : (
        <button
          type="button"
          className={className}
          style={buttonStyle}
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {busy ? t.uploading : t.attach}
        </button>
      )}
      {error && (
        <span role="alert" style={{ color: "#b42318", fontSize: 12, display: "block" }}>
          {error}
        </span>
      )}
    </>
  );
}
