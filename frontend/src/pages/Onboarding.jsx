
import { useState } from "react";
import {
  UserRound,
  MapPin,
  BriefcaseBusiness,
  Users,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const translations = {
  en: {
    title: "Tell us about your work",
    subtitle: "Help us personalize TaxReady AI for your profession.",
    trade: "What work do you do?",
    tradePlaceholder: "e.g. Electrician, Plumber, Freelancer",
    city: "City",
    cityPlaceholder: "Enter your city",
    province: "Province",
    provincePlaceholder: "Select province",
    workerType: "How do you work?",
    solo: "I work alone",
    helpers: "I work with helpers",
    helperCount: "How many helpers do you have?",
    income: "Approximate monthly income",
    incomePlaceholder: "Select income range",
    below: "Below Rs. 50,000",
    range1: "Rs. 50,000 – 100,000",
    range2: "Rs. 100,000 – 200,000",
    above: "Above Rs. 200,000",
    prefer: "Prefer not to say",
    documents: "Your documents",
    cnic: "I have a CNIC",
    ntn: "I have an NTN",
    license: "I have a trade license",
    submit: "Complete profile",
    submitting: "Saving profile...",
    required: "Please complete all required fields.",
    invalidHelpers: "Please enter a valid number of helpers.",
    provinces: [
      "Punjab",
      "Sindh",
      "Khyber Pakhtunkhwa",
      "Balochistan",
      "Islamabad Capital Territory",
      "Gilgit-Baltistan",
      "Azad Jammu and Kashmir",
    ],
  },
  ur: {
    title: "اپنے کام کے بارے میں بتائیں",
    subtitle: "اپنے کام کے مطابق TaxReady AI کو بہتر بنانے میں مدد کریں۔",
    trade: "آپ کیا کام کرتے ہیں؟",
    tradePlaceholder: "مثلاً الیکٹریشن، پلمبر، فری لانسر",
    city: "شہر",
    cityPlaceholder: "اپنا شہر درج کریں",
    province: "صوبہ",
    provincePlaceholder: "صوبہ منتخب کریں",
    workerType: "آپ کس طرح کام کرتے ہیں؟",
    solo: "میں اکیلے کام کرتا/کرتی ہوں",
    helpers: "میں مددگاروں کے ساتھ کام کرتا/کرتی ہوں",
    helperCount: "آپ کے کتنے مددگار ہیں؟",
    income: "تقریباً ماہانہ آمدنی",
    incomePlaceholder: "آمدنی کی حد منتخب کریں",
    below: "50,000 روپے سے کم",
    range1: "50,000 سے 100,000 روپے",
    range2: "100,000 سے 200,000 روپے",
    above: "200,000 روپے سے زیادہ",
    prefer: "بتانا نہیں چاہتے",
    documents: "آپ کے دستاویزات",
    cnic: "میرے پاس شناختی کارڈ ہے",
    ntn: "میرے پاس NTN ہے",
    license: "میرے پاس تجارتی لائسنس ہے",
    submit: "پروفائل مکمل کریں",
    submitting: "محفوظ ہو رہا ہے...",
    required: "براہ کرم تمام ضروری خانے پُر کریں۔",
    invalidHelpers: "مددگاروں کی درست تعداد درج کریں۔",
    provinces: [
      "پنجاب",
      "سندھ",
      "خیبر پختونخوا",
      "بلوچستان",
      "اسلام آباد",
      "گلگت بلتستان",
      "آزاد جموں و کشمیر",
    ],
  },
};

const provinceValues = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
];

export default function Onboarding({
  onSubmit,
  loading,
  error,
}) {
  const { isUrdu } = useLanguage();
  const language = isUrdu ? "ur" : "en";
  const text = translations[language];

  const [trade, setTrade] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [workerType, setWorkerType] = useState("solo");
  const [helpersCount, setHelpersCount] = useState("0");
  const [income, setIncome] = useState("");
  const [hasCnic, setHasCnic] = useState(false);
  const [hasNtn, setHasNtn] = useState(false);
  const [hasTradeLicense, setHasTradeLicense] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (!trade.trim() || !city.trim() || !province || !income) {
      setValidationError(text.required);
      return;
    }

    const count = Number(helpersCount);

    if (
      !Number.isInteger(count) ||
      count < 0 ||
      count > 100 ||
      (workerType === "solo" && count !== 0)
    ) {
      setValidationError(text.invalidHelpers);
      return;
    }

    await onSubmit({
      trade: trade.trim(),
      city: city.trim(),
      province,
      worker_type: workerType,
      helpers_count: workerType === "solo" ? 0 : count,
      monthly_income_band: income,
      has_cnic: hasCnic,
      has_ntn: hasNtn,
      has_trade_license: hasTradeLicense,
    });
  };

  return (
    <div
      className="onboarding-card"
      dir={isUrdu ? "rtl" : "ltr"}
    >
      <div className="onboarding-heading">
        <div className="onboarding-icon">
          <BriefcaseBusiness size={28} />
        </div>

        <h1>{text.title}</h1>
        <p>{text.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="onboarding-section">
          <h3>
            <BriefcaseBusiness size={18} />
            {text.trade}
          </h3>

          <input
            type="text"
            value={trade}
            onChange={(e) => setTrade(e.target.value)}
            placeholder={text.tradePlaceholder}
            maxLength={100}
            required
          />
        </div>

        <div className="onboarding-grid">
          <div className="onboarding-section">
            <h3>
              <MapPin size={18} />
              {text.city}
            </h3>

            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={text.cityPlaceholder}
              maxLength={100}
              required
            />
          </div>

          <div className="onboarding-section">
            <h3>{text.province}</h3>

            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              required
            >
              <option value="">{text.provincePlaceholder}</option>

              {provinceValues.map((value, index) => (
                <option key={value} value={value}>
                  {text.provinces[index]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="onboarding-section">
          <h3>
            <Users size={18} />
            {text.workerType}
          </h3>

          <div className="worker-type-options">
            <label className="choice-option">
              <input
                type="radio"
                name="workerType"
                value="solo"
                checked={workerType === "solo"}
                onChange={() => {
                  setWorkerType("solo");
                  setHelpersCount("0");
                }}
              />
              <span>{text.solo}</span>
            </label>

            <label className="choice-option">
              <input
                type="radio"
                name="workerType"
                value="with_helpers"
                checked={workerType === "with_helpers"}
                onChange={() => setWorkerType("with_helpers")}
              />
              <span>{text.helpers}</span>
            </label>
          </div>
        </div>

        {workerType === "with_helpers" && (
          <div className="onboarding-section">
            <h3>{text.helperCount}</h3>

            <input
              type="number"
              min="1"
              max="100"
              value={helpersCount}
              onChange={(e) => setHelpersCount(e.target.value)}
              required
            />
          </div>
        )}

        <div className="onboarding-section">
          <h3>
            <Wallet size={18} />
            {text.income}
          </h3>

          <select
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            required
          >
            <option value="">{text.incomePlaceholder}</option>
            <option value="below_50000">{text.below}</option>
            <option value="50000_100000">{text.range1}</option>
            <option value="100000_200000">{text.range2}</option>
            <option value="above_200000">{text.above}</option>
            <option value="prefer_not_to_say">{text.prefer}</option>
          </select>
        </div>

        <div className="onboarding-section">
          <h3>
            <ShieldCheck size={18} />
            {text.documents}
          </h3>

          <div className="document-options">
            <label className="document-option">
              <input
                type="checkbox"
                checked={hasCnic}
                onChange={(e) => setHasCnic(e.target.checked)}
              />
              <span>{text.cnic}</span>
            </label>

            <label className="document-option">
              <input
                type="checkbox"
                checked={hasNtn}
                onChange={(e) => setHasNtn(e.target.checked)}
              />
              <span>{text.ntn}</span>
            </label>

            <label className="document-option">
              <input
                type="checkbox"
                checked={hasTradeLicense}
                onChange={(e) =>
                  setHasTradeLicense(e.target.checked)
                }
              />
              <span>{text.license}</span>
            </label>
          </div>
        </div>

        {(validationError || error) && (
          <div className="error-message" role="alert">
            {validationError || error}
          </div>
        )}

        <button
          type="submit"
          className="primary-button"
          disabled={loading}
        >
          {loading ? text.submitting : text.submit}
        </button>
      </form>
    </div>
  );
}
