import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  HandCoins,
  RefreshCw,
  Receipt,
  BriefcaseBusiness,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

function amount(value) {
  const number = Number(value || 0);

  return `Rs. ${number.toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  })}`;
}

function getDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// One request returns everything the dashboard needs
async function fetchReportSummary() {
  const token = localStorage.getItem("taxready_token");

  const response = await fetch(`${API_BASE_URL}/reports/summary`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (response.status === 404) {
    throw new Error("REPORT_ENDPOINT_MISSING");
  }

  if (!response.ok) {
    throw new Error("Unable to load dashboard information.");
  }

  return response.json();
}

export default function DashboardOverview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [totals, setTotals] = useState({
    income: 0,
    expenses: 0,
    outstanding: 0,
  });

  const [recentActivity, setRecentActivity] = useState([]);

const { isUrdu } = useLanguage();

  const labels = {
    en: {
      title: "Business Overview",
      subtitle: "A combined view of your business finances.",
      income: "Total Income",
      expenses: "Total Expenses",
      balance: "Net Balance",
      outstanding: "Money owed to you",
      recent: "Recent Financial Activity",
      noActivity: "No financial activity found yet.",
      loading: "Loading your financial overview...",
      refresh: "Refresh",
      incomeLabel: "Income",
      expenseLabel: "Expense",
      jobPayment: "Job Payment",
      jobExpense: "Job Expense",
      businessExpense: "Business Expense",
      transaction: "Transaction",
      loadError: "Some financial information could not be loaded.",
    },
    ur: {
      title: "کاروباری جائزہ",
      subtitle: "آپ کے کاروبار کے مالی معاملات کا مجموعی جائزہ۔",
      income: "کل آمدنی",
      expenses: "کل اخراجات",
      balance: "خالص بیلنس",
      outstanding: "آپ کے ذمے بقایا رقم",
      recent: "حالیہ مالی سرگرمیاں",
      noActivity: "ابھی کوئی مالی سرگرمی موجود نہیں۔",
      loading: "مالی معلومات لوڈ ہو رہی ہیں...",
      refresh: "ریفریش کریں",
      incomeLabel: "آمدنی",
      expenseLabel: "اخراجات",
      jobPayment: "کام کی ادائیگی",
      jobExpense: "کام کا خرچ",
      businessExpense: "کاروباری خرچ",
      transaction: "لین دین",
      loadError: "کچھ مالی معلومات لوڈ نہیں ہو سکیں۔",
    },
  };

  const t = isUrdu ? labels.ur : labels.en;

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const report = await fetchReportSummary();

      setTotals({
        income: Number(report.overview?.received_income || 0),
        expenses: Number(report.overview?.total_expenses || 0),
        // Money owed on jobs + old udhaar records
        outstanding: Number(report.outstanding?.combined || 0),
      });

      // The backend already sorts records, newest first
      const activity = (report.records || []).slice(0, 6).map((item) => {
        let title = item.description;
        let category = item.category;

        if (item.source === "job_payment") {
          title = item.description || t.jobPayment;
          category = t.jobPayment;
        } else if (item.source === "job_expense") {
          title = item.description || item.category || t.jobExpense;
        } else if (item.source === "business_expense") {
          title = item.description || item.category || t.businessExpense;
        } else {
          title = item.description || item.category || t.transaction;
        }

        return {
          id: item.id,
          title,
          category: category || t.transaction,
          date: item.date,
          amount: Number(item.amount || 0),
          type: item.type === "income" ? "income" : "expense",
        };
      });

      setRecentActivity(activity);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(
        err.message === "REPORT_ENDPOINT_MISSING"
          ? isUrdu
            ? "رپورٹ سروس بیک اینڈ پر نہیں ملی۔ main.py میں reports router شامل کر کے بیک اینڈ دوبارہ چلائیں۔"
            : "The report service was not found on the backend. Add the reports router to backend\\app\\main.py and restart the backend."
          : err.message || t.loadError
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const balance = totals.income - totals.expenses;

  const cards = [
    {
      title: t.income,
      value: totals.income,
      icon: TrendingUp,
      color: "text-green-700",
      background: "bg-green-50",
    },
    {
      title: t.expenses,
      value: totals.expenses,
      icon: TrendingDown,
      color: "text-red-600",
      background: "bg-red-50",
    },
    {
      title: t.balance,
      value: balance,
      icon: Wallet,
      color: balance >= 0 ? "text-green-700" : "text-red-600",
      background: "bg-green-50",
    },
    {
      title: t.outstanding,
      value: totals.outstanding,
      icon: HandCoins,
      color: "text-amber-700",
      background: "bg-amber-50",
    },
  ];

  return (
    <section className="w-full space-y-6 p-4 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-white px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          {t.refresh}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
          <RefreshCw
            size={22}
            className="mx-auto mb-3 animate-spin text-green-700"
          />
          {t.loading}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <div
                      className={`rounded-lg p-2 ${card.background} ${card.color}`}
                    >
                      <Icon size={20} />
                    </div>
                  </div>

                  <p
                    className={`mt-4 break-words text-2xl font-bold ${card.color}`}
                  >
                    {amount(card.value)}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <Receipt size={19} className="text-green-700" />
              <h2 className="text-lg font-bold text-gray-900">
                {t.recent}
              </h2>
            </div>

            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                {t.noActivity}
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentActivity.map((item) => {
                  const isIncome = item.type === "income";

                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`rounded-full p-2 ${
                            isIncome
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownRight size={19} />
                          ) : (
                            <ArrowUpRight size={19} />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.category}
                            {item.date ? ` · ${getDate(item.date)}` : ""}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`whitespace-nowrap text-sm font-bold ${
                          isIncome ? "text-green-700" : "text-red-600"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {amount(item.amount)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <p className="text-xs leading-relaxed text-gray-500">
        {isUrdu
          ? "یہ مالی خلاصہ آپ کے درج کردہ ریکارڈز پر مبنی ہے۔ یہ ٹیکس مشورہ یا ٹیکس فائلنگ نہیں ہے۔"
          : "This financial overview is based on records you enter. It is not tax advice or tax filing."}
      </p>
    </section>
  );
}