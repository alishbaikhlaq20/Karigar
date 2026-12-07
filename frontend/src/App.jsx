
import { useEffect, useState } from "react";

import {
  Languages,
  Wallet,
  ShieldCheck,
  BarChart3,
  HandCoins,
  ClipboardCheck,
  FileText,
  BriefcaseBusiness,
  Receipt,
  Mic,
  Calculator,
} from "lucide-react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Onboarding from "./pages/Onboarding";
import Transactions from "./pages/Transactions";
import DashboardOverview from "./pages/DashboardOverview";
import Reports from "./pages/Reports";
import Udhaar from "./pages/Udhaar";
import TaxReadiness from "./pages/TaxReadiness";
import Documents from "./pages/Documents";
import Jobs from "./pages/Jobs";
import TrustPassport from "./pages/TrustPassport";
import VoiceLog from "./pages/VoiceLog";
import TaxEstimate from "./pages/TaxEstimate";
import TaxGuide from "./pages/TaxGuide";
import TaxRulesAdmin from "./pages/TaxRulesAdmin";
import TaxReminderBanner from "./components/TaxReminderBanner";
import BusinessExpenses from "./pages/BusinessExpenses";

import { useLanguage } from "./context/LanguageContext";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  getWorkerProfile,
  createWorkerProfile,
  logoutUser,
} from "./services/api";

function App() {
  const { language, setLanguage, t, isUrdu } = useLanguage();

  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Load user and check whether worker profile exists.
  const loadUserProfile = async (currentUser) => {
    setUser(currentUser);
    setLanguage(currentUser.language || language);

    try {
      const workerProfile = await getWorkerProfile();

      setProfile(workerProfile);
      setNeedsOnboarding(false);
      setPage("dashboard");
    } catch (err) {
      if (err.status === 404) {
        setProfile(null);
        setNeedsOnboarding(true);
      } else {
        throw err;
      }
    }
  };

  // Restore session when the app opens.
  useEffect(() => {
    let active = true;

    async function checkSession() {
      const token = localStorage.getItem("taxready_token");

      if (!token) {
        if (active) setCheckingSession(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (active) {
          await loadUserProfile(currentUser);
        }
      } catch (err) {
        logoutUser();

        if (active) {
          setUser(null);
          setError(
            err.message === "NETWORK_ERROR"
              ? t("networkError")
              : "Unable to load your account. Please log in again."
          );
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Login
  const handleLogin = async (credentials) => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      await loginUser(credentials);

      const currentUser = await getCurrentUser();

      await loadUserProfile(currentUser);
    } catch (err) {
      logoutUser();
      setUser(null);

      if (err.message === "NETWORK_ERROR") {
        setError(t("networkError"));
      } else if (err.status === 401) {
        setError(
          language === "ur"
            ? "موبائل نمبر یا پاس ورڈ درست نہیں ہے۔"
            : "Incorrect phone number or password."
        );
      } else {
        setError(err.message || t("genericError"));
      }
    } finally {
      setLoading(false);
    }
  };

  // Registration
  const handleRegister = async (userData) => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      await registerUser(userData);

      setLanguage(userData.language);
      setPage("login");
      setNotice(t("registerSuccess"));
    } catch (err) {
      if (err.message === "NETWORK_ERROR") {
        setError(t("networkError"));
      } else if (err.status === 409) {
        setError(
          language === "ur"
            ? "یہ موبائل نمبر پہلے سے رجسٹرڈ ہے۔"
            : "This phone number is already registered."
        );
      } else {
        setError(err.message || t("genericError"));
      }
    } finally {
      setLoading(false);
    }
  };

  // Save onboarding profile
  const handleOnboarding = async (profileData) => {
    setLoading(true);
    setError("");

    try {
      const savedProfile = await createWorkerProfile(profileData);

      setProfile(savedProfile);
      setNeedsOnboarding(false);
      setPage("dashboard");
    } catch (err) {
      if (err.message === "NETWORK_ERROR") {
        setError(t("networkError"));
      } else {
        setError(err.message || t("genericError"));
      }
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    logoutUser();

    setUser(null);
    setProfile(null);
    setNeedsOnboarding(false);
    setPage("login");
    setError("");
    setNotice("");
  };

  // Navigation
  const switchPage = (nextPage) => {
    setPage(nextPage);
    setError("");
    setNotice("");
  };

  // Loading screen
  if (checkingSession) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">
          <Wallet size={30} />
        </div>
        <p>{t("brand")}</p>
      </div>
    );
  }

  return (
    <main className="app-shell" dir={isUrdu ? "rtl" : "ltr"}>

      {/* Authentication and onboarding header */}
      {(!user || needsOnboarding) && (
        <header className="topbar">
          <div className="brand">
            <div className="brand-icon">
              <Wallet size={23} />
            </div>
            <span>{t("brand")}</span>
          </div>

          <button
            type="button"
            className="language-button"
            onClick={() =>
              setLanguage(language === "en" ? "ur" : "en")
            }
          >
            <Languages size={18} />
            {t("language")}
          </button>
        </header>
      )}

      {/* Login and Registration */}
      {!user ? (
        <section className="auth-layout">
          <div className="welcome-panel">
            <div className="welcome-icon">
              <Wallet size={36} />
            </div>

            <span className="eyebrow">
              FINANCIAL MANAGEMENT MADE SIMPLE
            </span>

            <h1>{t("tagline")}</h1>
            <p>{t("taglineUr")}</p>

            <div className="welcome-features">
              <div>
                <ShieldCheck size={20} />
                <span>
                  {isUrdu
                    ? "آپ کی معلومات محفوظ"
                    : "Your information stays protected"}
                </span>
              </div>

              <div>
                <Wallet size={20} />
                <span>
                  {isUrdu
                    ? "اپنی آمدنی اور اخراجات کا حساب رکھیں"
                    : "Keep track of income and expenses"}
                </span>
              </div>
            </div>
          </div>

          <div className="auth-panel">
            {page === "login" ? (
              <Login
                onLogin={handleLogin}
                onSwitchToRegister={() => switchPage("register")}
                loading={loading}
                error={error}
              />
            ) : (
              <Register
                onRegister={handleRegister}
                onSwitchToLogin={() => switchPage("login")}
                loading={loading}
                error={error}
              />
            )}

            {notice && (
              <div className="success-message" role="status">
                {notice}
              </div>
            )}
          </div>
        </section>

      ) : needsOnboarding ? (

        /* Worker Onboarding */
        <section className="onboarding-layout">
          <Onboarding
            onSubmit={handleOnboarding}
            loading={loading}
            error={error}
          />
        </section>

      ) : (

        /* Logged-in application */
        <div className="authenticated-layout">

          {/* Application Navigation */}
          <nav className="app-navigation">

            <div className="app-navigation-brand">
              <Wallet size={21} />
              <strong>Karigar</strong>
            </div>

            <div className="app-navigation-links">

              {/* Dashboard */}
              <button
                type="button"
                className={
                  page === "dashboard"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("dashboard")}
              >
                <Wallet size={17} />
                {isUrdu ? "ڈیش بورڈ" : "Dashboard"}
              </button>

              {/* Job Ledger */}
              <button
                type="button"
                className={
                  page === "jobs"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("jobs")}
              >
                <BriefcaseBusiness size={17} />
                {isUrdu ? "کام کا ریکارڈ" : "Job Ledger"}
              </button>

              {/* Business Expenses */}
              <button
                type="button"
                className={
                  page === "business-expenses"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("business-expenses")}
              >
                <Receipt size={17} />
                {isUrdu ? "کاروباری اخراجات" : "Business Expenses"}
              </button>

              {/* Reports */}
              <button
                type="button"
                className={
                  page === "reports"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("reports")}
              >
                <BarChart3 size={17} />
                {isUrdu ? "رپورٹس" : "Reports"}
              </button>

              {/* Udhaar */}
              <button
                type="button"
                className={
                  page === "udhaar"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("udhaar")}
              >
                <HandCoins size={17} />
                {isUrdu ? "ادھار" : "Udhaar"}
              </button>

              {/* Tax Readiness */}
              <button
                type="button"
                className={
                  page === "tax-readiness"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("tax-readiness")}
              >
                <ClipboardCheck size={17} />
                {isUrdu ? "ٹیکس کی تیاری" : "Tax Readiness"}
              </button>

              {/* Tax Estimate */}
              <button
                type="button"
                className={
                  page === "tax-estimate"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("tax-estimate")}
              >
                <Calculator size={17} />
                {isUrdu ? "ٹیکس کا اندازہ" : "Tax Estimate"}
              </button>

              {/* Voice Entry */}
              <button
                type="button"
                className={
                  page === "voice"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("voice")}
              >
                <Mic size={17} />
                {isUrdu ? "آواز سے اندراج" : "Voice Entry"}
              </button>

              {/* Trust Passport */}
              <button
                type="button"
                className={
                  page === "trust-passport"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("trust-passport")}
              >
                <ShieldCheck size={17} />
                {isUrdu ? "ٹرسٹ پاسپورٹ" : "Trust Passport"}
              </button>

              {/* Documents */}
              <button
                type="button"
                className={
                  page === "documents"
                    ? "app-nav-link active"
                    : "app-nav-link"
                }
                onClick={() => switchPage("documents")}
              >
                <FileText size={17} />
                {isUrdu ? "دستاویزات" : "Documents"}
              </button>

            </div>

            {/* Language Toggle */}
            <button
              type="button"
              className="app-language-button"
              onClick={() =>
                setLanguage(language === "en" ? "ur" : "en")
              }
            >
              <Languages size={17} />
              {language === "en" ? "اردو" : "English"}
            </button>

          </nav>

          {/* Application Pages */}
          {page === "dashboard" ? (
            <div className="dashboard-page">
              <TaxReminderBanner onOpen={() => switchPage("tax-estimate")} />
              <DashboardOverview />

              <Transactions
                onLogout={handleLogout}
              />
            </div>
          ) : page === "jobs" ? (
            <Jobs />
          ) : page === "business-expenses" ? (
            <BusinessExpenses />
          ) : page === "reports" ? (
            <Reports
              onBack={() => switchPage("dashboard")}
            />
          ) : page === "udhaar" ? (
            <Udhaar
              onBack={() => switchPage("dashboard")}
            />
          ) : page === "tax-readiness" ? (
            <TaxReadiness
              onBack={() => switchPage("dashboard")}
            />
          ) : page === "tax-estimate" ? (
            <TaxEstimate onNavigate={switchPage} />
          ) : page === "tax-guide" ? (
            <TaxGuide onNavigate={switchPage} />
          ) : page === "tax-admin" ? (
            <TaxRulesAdmin onNavigate={switchPage} />
          ) : page === "voice" ? (
            <VoiceLog />
          ) : page === "trust-passport" ? (
            <TrustPassport />
          ) : page === "documents" ? (
            <Documents
              onBack={() => switchPage("dashboard")}
            />
          ) : (
            <Transactions
              onLogout={handleLogout}
            />
          )}

        </div>
      )}

      {/* Footer on authentication and onboarding screens */}
      {(!user || needsOnboarding) && (
        <footer className="app-footer">
          <p>{t("footer")}</p>
        </footer>
      )}

    </main>
  );
}

export default App;
