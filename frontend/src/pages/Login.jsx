import { useState } from "react";
import {
  Eye,
  EyeOff,
  Phone,
  LockKeyhole,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function Login({ onLogin, onSwitchToRegister, loading, error }) {
  const { t, isUrdu } = useLanguage();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (!phone.trim() || !password) {
      setValidationError(t("required"));
      return;
    }

    await onLogin({
      phone: phone.trim().replace(/[\s-]/g, ""),
      password,
    });
  };

  return (
    <div className={`auth-card ${isUrdu ? "urdu" : ""}`} dir={isUrdu ? "rtl" : "ltr"}>
      <div className="auth-heading">
        <div className="auth-icon">
          <LockKeyhole size={25} />
        </div>

        <h2>{t("loginTitle")}</h2>
        <p>{t("loginSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit}>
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
              placeholder="••••••••"
              autoComplete="current-password"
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

        {(validationError || error) && (
          <div className="error-message" role="alert">
            {validationError || error}
          </div>
        )}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? t("loggingIn") : t("login")}
          {!isUrdu && <ArrowRight size={18} />}
        </button>
      </form>

      <div className="auth-switch">
        <span>{t("noAccount")}</span>
        <button type="button" onClick={onSwitchToRegister}>
          {t("createAccount")}
        </button>
      </div>

      <div className="security-note">
        <ShieldCheck size={17} />
        <span>{t("secure")}</span>
      </div>
    </div>
  );
}