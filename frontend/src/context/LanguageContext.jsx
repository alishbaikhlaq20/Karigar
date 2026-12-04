import { createContext, useContext, useState } from "react";

const LanguageContext = createContext(null);

const translations = {
  en: {
    brand: "TaxReady AI",
    tagline: "Your work. Your finances. Your future.",
    taglineUr: "آپ کا کام، آپ کے مالی معاملات، آپ کا مستقبل",
    loginTitle: "Welcome back",
    loginSubtitle: "Sign in to manage your work and finances.",
    registerTitle: "Create your account",
    registerSubtitle: "Start managing your work and finances with ease.",
    fullName: "Full name",
    phone: "Mobile number",
    password: "Password",
    confirmPassword: "Confirm password",
    login: "Login",
    register: "Create account",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    createAccount: "Register here",
    loginHere: "Login here",
    consent: "I agree to the collection and use of my information to provide TaxReady AI services.",
    consentRequired: "Please provide your consent to continue.",
    passwordHint: "At least 8 characters",
    phoneHint: "Example: 03001234567",
    passwordMismatch: "Passwords do not match.",
    invalidPhone: "Enter a valid Pakistani mobile number.",
    passwordShort: "Password must be at least 8 characters.",
    nameShort: "Please enter your full name.",
    required: "Please fill in all required fields.",
    loginSuccess: "Login successful!",
    registerSuccess: "Account created successfully. Please log in.",
    logout: "Logout",
    loggingIn: "Logging in...",
    registering: "Creating account...",
    welcome: "Welcome",
    accountReady: "Your TaxReady AI account is ready.",
    dashboardComing: "Your financial dashboard will appear here.",
    language: "اردو",
    english: "English",
    urdu: "اردو",
    secure: "Your information is protected.",
    footer: "Built to make financial management easier for Pakistani workers.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    networkError: "Could not connect to the server. Please try again.",
    genericError: "Something went wrong. Please try again.",
  },
  ur: {
    brand: "ٹیکس ریڈی اے آئی",
    tagline: "آپ کا کام، آپ کے مالی معاملات، آپ کا مستقبل",
    taglineUr: "اپنے کام اور مالی معاملات کو آسانی سے سنبھالیں",
    loginTitle: "خوش آمدید",
    loginSubtitle: "اپنے کام اور مالی معاملات کو سنبھالنے کے لیے لاگ ان کریں۔",
    registerTitle: "اپنا اکاؤنٹ بنائیں",
    registerSubtitle: "اپنے کام اور مالی معاملات کو آسانی سے منظم کریں۔",
    fullName: "پورا نام",
    phone: "موبائل نمبر",
    password: "پاس ورڈ",
    confirmPassword: "پاس ورڈ دوبارہ درج کریں",
    login: "لاگ ان",
    register: "اکاؤنٹ بنائیں",
    noAccount: "کیا آپ کا اکاؤنٹ نہیں ہے؟",
    haveAccount: "کیا آپ کا پہلے سے اکاؤنٹ ہے؟",
    createAccount: "یہاں رجسٹر کریں",
    loginHere: "یہاں لاگ ان کریں",
    consent: "میں ٹیکس ریڈی اے آئی کی خدمات فراہم کرنے کے لیے اپنی معلومات جمع کرنے اور استعمال کرنے کی اجازت دیتا/دیتی ہوں۔",
    consentRequired: "آگے بڑھنے کے لیے اجازت دینا ضروری ہے۔",
    passwordHint: "کم از کم 8 حروف",
    phoneHint: "مثال: 03001234567",
    passwordMismatch: "دونوں پاس ورڈ ایک جیسے نہیں ہیں۔",
    invalidPhone: "درست پاکستانی موبائل نمبر درج کریں۔",
    passwordShort: "پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔",
    nameShort: "براہ کرم اپنا پورا نام درج کریں۔",
    required: "براہ کرم تمام ضروری خانے پُر کریں۔",
    loginSuccess: "آپ کامیابی سے لاگ ان ہو گئے ہیں۔",
    registerSuccess: "اکاؤنٹ بن گیا ہے۔ اب لاگ ان کریں۔",
    logout: "لاگ آؤٹ",
    loggingIn: "لاگ ان ہو رہا ہے...",
    registering: "اکاؤنٹ بنایا جا رہا ہے...",
    welcome: "خوش آمدید",
    accountReady: "آپ کا ٹیکس ریڈی اے آئی اکاؤنٹ تیار ہے۔",
    dashboardComing: "آپ کا مالی ڈیش بورڈ یہاں دکھایا جائے گا۔",
    language: "English",
    english: "English",
    urdu: "اردو",
    secure: "آپ کی معلومات محفوظ ہیں۔",
    footer: "پاکستانی محنت کشوں کے لیے مالی معاملات کو آسان بنانے کا ذریعہ۔",
    showPassword: "پاس ورڈ دکھائیں",
    hidePassword: "پاس ورڈ چھپائیں",
    networkError: "سرور سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
    genericError: "کچھ غلط ہو گیا ہے۔ دوبارہ کوشش کریں۔",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("taxready_language") || "en";
  });

  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage);
    localStorage.setItem("taxready_language", newLanguage);
  };

  const t = (key) => translations[language]?.[key] || translations.en[key] || key;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: changeLanguage,
        t,
        isUrdu: language === "ur",
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}