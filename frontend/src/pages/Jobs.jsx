
import { useEffect, useState } from "react";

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

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/jobs/");
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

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
      setSuccess("Job created successfully.");
      await loadJobs();
    } catch (err) {
      setError(err.message);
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
      await apiRequest(`/jobs/${jobId}/expenses`, {
        method: "POST",
        body: JSON.stringify({
          ...expenseForm,
          amount: expenseForm.amount,
          description: expenseForm.description || null,
        }),
      });

      setExpenseForm(emptyExpense);
      setActiveForm(null);
      setSuccess("Expense added successfully.");
      await loadJobs();
    } catch (err) {
      setError(err.message);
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
      await apiRequest(`/jobs/${jobId}/payments`, {
        method: "POST",
        body: JSON.stringify({
          ...paymentForm,
          amount: paymentForm.amount,
          note: paymentForm.note || null,
        }),
      });

      setPaymentForm(emptyPayment);
      setActiveForm(null);
      setSuccess("Payment recorded successfully.");
      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function toggleForm(jobId, formType) {
    setExpandedJob(jobId);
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
    <div className="jobs-page">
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
          <h1>Job Ledger</h1>
          <p className="jobs-muted">
            Track your work, expenses, customer payments and outstanding balances.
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
          {showJobForm ? "Close Form" : "+ Add New Job"}
        </button>
      </div>

      {error && <div className="jobs-alert jobs-error">{error}</div>}
      {success && <div className="jobs-alert jobs-success">{success}</div>}

      <div className="jobs-stats">
        <div className="jobs-stat">
          <span>Total Agreed Work</span>
          <strong>{money(totalAgreed)}</strong>
        </div>
        <div className="jobs-stat">
          <span>Payments Received</span>
          <strong>{money(totalReceived)}</strong>
        </div>
        <div className="jobs-stat">
          <span>Outstanding</span>
          <strong>{money(totalOutstanding)}</strong>
        </div>
        <div className="jobs-stat">
          <span>Job Expenses</span>
          <strong>{money(totalExpenses)}</strong>
        </div>
      </div>

      {showJobForm && (
        <section className="jobs-panel">
          <h2>Create a Job Record</h2>
          <form onSubmit={createJob}>
            <div className="jobs-form-grid">
              <div className="jobs-field">
                <label>Client Name *</label>
                <input
                  name="client_name"
                  value={jobForm.client_name}
                  onChange={updateJobField}
                  placeholder="e.g. Ahmed"
                  required
                />
              </div>

              <div className="jobs-field">
                <label>Client Phone</label>
                <input
                  name="client_phone"
                  value={jobForm.client_phone}
                  onChange={updateJobField}
                  placeholder="03XXXXXXXXX"
                />
              </div>

              <div className="jobs-field">
                <label>Trade / Job Type *</label>
                <input
                  name="trade_type"
                  value={jobForm.trade_type}
                  onChange={updateJobField}
                  placeholder="e.g. Plumbing"
                  required
                />
              </div>

              <div className="jobs-field">
                <label>Job Date *</label>
                <input
                  type="date"
                  name="job_date"
                  value={jobForm.job_date}
                  onChange={updateJobField}
                  required
                />
              </div>

              <div className="jobs-field">
                <label>Agreed Amount (Rs.) *</label>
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
                <label>Work Status *</label>
                <select
                  name="work_status"
                  value={jobForm.work_status}
                  onChange={updateJobField}
                >
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="jobs-field full">
                <label>Work Description</label>
                <textarea
                  name="description"
                  value={jobForm.description}
                  onChange={updateJobField}
                  placeholder="Describe the work performed..."
                />
              </div>

              <div className="jobs-field full">
                <label>Additional Notes</label>
                <textarea
                  name="notes"
                  value={jobForm.notes}
                  onChange={updateJobField}
                  placeholder="Any additional details..."
                />
              </div>
            </div>

            <div className="jobs-form-actions">
              <button className="jobs-primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Job"}
              </button>
              <button
                className="jobs-secondary"
                type="button"
                onClick={() => setShowJobForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="jobs-list-heading">
        <h2>Your Jobs ({jobs.length})</h2>
        <button className="jobs-secondary" onClick={loadJobs}>
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="jobs-empty">Loading your jobs...</div>
      ) : jobs.length === 0 ? (
        <div className="jobs-empty">
          <h3>No jobs recorded yet</h3>
          <p>Create your first job to start tracking income, expenses and payments.</p>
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
                  {job.payment_status || "unpaid"}
                </span>
              </div>

              <div className="job-metrics">
                <div className="job-metric">
                  <span>Agreed Amount</span>
                  <strong>{money(job.agreed_amount)}</strong>
                </div>
                <div className="job-metric">
                  <span>Received</span>
                  <strong>{money(job.total_received)}</strong>
                </div>
                <div className="job-metric">
                  <span>Outstanding</span>
                  <strong>{money(job.outstanding_amount)}</strong>
                </div>
                <div className="job-metric">
                  <span>Expenses</span>
                  <strong>{money(job.total_expenses)}</strong>
                </div>
              </div>

              <div className="job-actions">
                <button
                  className="jobs-small"
                  onClick={() => {
                    setExpandedJob(isExpanded ? null : job.id);
                    setActiveForm(null);
                  }}
                >
                  {isExpanded ? "Hide Details" : "View Details"}
                </button>
                <button
                  className="jobs-small"
                  onClick={() => toggleForm(job.id, "expense")}
                >
                  + Add Expense
                </button>
                <button
                  className="jobs-small"
                  onClick={() => toggleForm(job.id, "payment")}
                  disabled={Number(job.outstanding_amount || 0) <= 0 || job.work_status === "cancelled"}
                >
                  + Record Payment
                </button>
              </div>

              {isFormForJob && activeForm.type === "expense" && (
                <form
                  className="job-inline-form"
                  onSubmit={(event) => addExpense(event, job.id)}
                >
                  <h4>Add Job Expense</h4>
                  <div className="jobs-form-grid">
                    <div className="jobs-field">
                      <label>Category *</label>
                      <select
                        value={expenseForm.category}
                        onChange={(event) =>
                          setExpenseForm({ ...expenseForm, category: event.target.value })
                        }
                      >
                        <option>Materials</option>
                        <option>Transport</option>
                        <option>Helper Wages</option>
                        <option>Tools</option>
                        <option>Food</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="jobs-field">
                      <label>Amount (Rs.) *</label>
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
                      <label>Expense Date *</label>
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
                      <label>Description</label>
                      <input
                        value={expenseForm.description}
                        onChange={(event) =>
                          setExpenseForm({ ...expenseForm, description: event.target.value })
                        }
                        placeholder="e.g. PVC pipes"
                      />
                    </div>
                  </div>
                  <div className="jobs-form-actions">
                    <button className="jobs-primary" disabled={saving}>
                      {saving ? "Saving..." : "Save Expense"}
                    </button>
                    <button
                      type="button"
                      className="jobs-secondary"
                      onClick={() => setActiveForm(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {isFormForJob && activeForm.type === "payment" && (
                <form
                  className="job-inline-form"
                  onSubmit={(event) => addPayment(event, job.id)}
                >
                  <h4>Record Customer Payment</h4>
                  <p className="jobs-muted">
                    Remaining balance: {money(job.outstanding_amount)}
                  </p>
                  <div className="jobs-form-grid" style={{ marginTop: 12 }}>
                    <div className="jobs-field">
                      <label>Payment Amount (Rs.) *</label>
                      <input
                        type="number"
                        min="0.01"
                        max={job.outstanding_amount}
                        step="0.01"
                        value={paymentForm.amount}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, amount: event.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="jobs-field">
                      <label>Payment Date *</label>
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
                      <label>Payment Method *</label>
                      <select
                        value={paymentForm.payment_method}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, payment_method: event.target.value })
                        }
                      >
                        <option value="cash">Cash</option>
                        <option value="bank">Bank Transfer</option>
                        <option value="easypaisa">Easypaisa</option>
                        <option value="jazzcash">JazzCash</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="jobs-field">
                      <label>Payment Note</label>
                      <input
                        value={paymentForm.note}
                        onChange={(event) =>
                          setPaymentForm({ ...paymentForm, note: event.target.value })
                        }
                        placeholder="Optional note"
                      />
                    </div>
                  </div>
                  <div className="jobs-form-actions">
                    <button className="jobs-primary" disabled={saving}>
                      {saving ? "Saving..." : "Save Payment"}
                    </button>
                    <button
                      type="button"
                      className="jobs-secondary"
                      onClick={() => setActiveForm(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {isExpanded && (
                <div className="job-details">
                  <h4>Job Financial Summary</h4>
                  <div className="job-detail-row">
                    <span>Work status</span>
                    <strong>{(job.work_status || "").replace("_", " ")}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>Earned (completed jobs)</span>
                    <strong>{money(job.earned)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>Payments received</span>
                    <strong>{money(job.total_received)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>Outstanding balance</span>
                    <strong>{money(job.outstanding_amount)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>Total expenses</span>
                    <strong>{money(job.total_expenses)}</strong>
                  </div>
                  <div className="job-detail-row">
                    <span>Profit (earned minus expenses)</span>
                    <strong>{money(job.profit)}</strong>
                  </div>
                  {job.notes && (
                    <div className="job-detail-row">
                      <span>Notes</span>
                      <strong>{job.notes}</strong>
                    </div>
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
