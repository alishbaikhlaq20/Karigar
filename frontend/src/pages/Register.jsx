
import { useState } from "react";
import {
  Eye,
  EyeOff,
  UserRound,
  Phone,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function Register({
  onRegister,
  onSwitchToLogin,
  loading,
  error,
}) {
  const { t, isUrdu, language } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  // Strong password requirements
  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number (0-9)",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character (@, #, $, etc.)",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
    {
      label: "No spaces",
      valid: !/\s/.test(password),
    },
  ];

  const isStrongPassword = passwordRules.every((rule) => rule.valid);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    const cleanPhone = phone.trim().replace(/[\s-]/g, "");

    if (!fullName.trim() || !cleanPhone || !password || !confirmPassword) {
      setValidationError(t("required"));
      return;
    }

    if (fullName.trim().length < 2) {
      setValidationError(t("nameShort"));
      return;
    }

    if (!/^(?:03\d{9}|\+923\d{9}|923\d{9})$/.test(cleanPhone)) {
      setValidationError(t("invalidPhone"));
      return;
    }

    if (!isStrongPassword) {
      setValidationError(
        "Please fulfill all password requirements before registering."
      );
      return;
    }

    if (password !== confirmPassword) {
      setValidationError(t("passwordMismatch"));
      return;
    }

    if (!consent) {
      setValidationError(t("consentRequired"));
      return;
    }

    await onRegister({
      full_name: fullName.trim(),
      phone: cleanPhone,
      password,
      language,
      consent_given: true,
    });
  };

  return (
    <div
      className={`auth-card register-card ${isUrdu ? "urdu" : ""}`}
      dir={isUrdu ? "rtl" : "ltr"}
    >
      <div className="auth-heading">
        <div className="auth-icon">
          <UserRound size={25} />
        </div>

        <h2>{t("registerTitle")}</h2>
        <p>{t("registerSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>{t("fullName")}</label>
          <div className="input-wrapper">
            <UserRound size={19} className="input-icon" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("fullName")}
              autoComplete="name"
              required
              maxLength={100}
            />
          </div>
        </div>

        <div className="form-group">
          <label>{t("phone")}</label>
          <div className="input-wrapper">
            <Phone size={19} className="input-icon" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phoneHint")}
              autoComplete="tel"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>{t("password")}</label>
          <div className="input-wrapper">
            <LockKeyhole size={19} className="input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("passwordHint")}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {/* Live password requirements */}
        <div className="password-requirements">
          <p>Password must contain:</p>

          {passwordRules.map((rule, index) => (
            <div
              key={index}
              className={`password-rule ${rule.valid ? "valid" : ""}`}
            >
              <span>{rule.valid ? "✓" : "○"}</span>
              {rule.label}
            </div>
          ))}
        </div>

        <div className="form-group">
          <label>{t("confirmPassword")}</label>
          <div className="input-wrapper">
            <LockKeyhole size={19} className="input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        <label className="consent-row">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>{t("consent")}</span>
        </label>

        {(validationError || error) && (
          <div className="error-message" role="alert">
            {validationError || error}
          </div>
        )}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? t("registering") : t("register")}
        </button>
      </form>

      <div className="auth-switch">
        <span>{t("haveAccount")}</span>
        <button type="button" onClick={onSwitchToLogin}>
          {t("loginHere")}
        </button>
      </div>

      <div className="security-note">
        <ShieldCheck size={17} />
        <span>{t("secure")}</span>
      </div>
    </div>
  );
}
