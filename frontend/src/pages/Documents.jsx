
import { useEffect, useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  FileCheck2,
  ShieldCheck,
  ExternalLink
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const DOCUMENT_TYPES = [
  {
    id: "cnic",
    icon: ShieldCheck,
    en: "CNIC",
    ur: "شناختی کارڈ",
    descriptionEn: "Upload your Computerized National Identity Card.",
    descriptionUr: "اپنا کمپیوٹرائزڈ قومی شناختی کارڈ اپ لوڈ کریں۔"
  },
  {
    id: "ntn",
    icon: FileCheck2,
    en: "NTN Certificate",
    ur: "این ٹی این سرٹیفکیٹ",
    descriptionEn: "Upload your National Tax Number certificate.",
    descriptionUr: "اپنا نیشنل ٹیکس نمبر سرٹیفکیٹ اپ لوڈ کریں۔"
  },
  {
    id: "trade_license",
    icon: FileText,
    en: "Trade License",
    ur: "ٹریڈ لائسنس",
    descriptionEn: "Upload your business or trade license.",
    descriptionUr: "اپنا کاروباری یا تجارتی لائسنس اپ لوڈ کریں۔"
  }
];

// Official government destinations.
// These are guidance portals, not a guarantee that
// every type of trade licence can be applied for online.

const NTN_PORTAL = {
  url: "https://e.fbr.gov.pk"
};

const TRADE_LICENSE_PORTALS = {
  punjab: {
    url: "https://ebiz.punjab.gov.pk/",
    label: "Punjab Business Registration Portal",
    buttonEn: "Open Punjab Business Portal",
    buttonUr: "پنجاب بزنس پورٹل کھولیں",
    noteEn:
      "Explore business registration services and check the requirements for your trade. Your local municipal authority may handle specific trade licences.",
    noteUr:
      "کاروباری رجسٹریشن کی سہولیات اور اپنے کام کے تقاضے معلوم کریں۔ مخصوص تجارتی لائسنس متعلقہ بلدیاتی ادارہ جاری کر سکتا ہے۔"
  },

  sindh: {
    url: "https://business.gos.pk/en/regulatorycatalog",
    label: "Sindh Business Regulatory Directory",
    buttonEn: "Find Trade Licence",
    buttonUr: "ٹریڈ لائسنس تلاش کریں",
    noteEn:
      "Find the relevant licensing department and requirements for your business or trade.",
    noteUr:
      "اپنے کاروبار یا کام کے لیے متعلقہ لائسنسنگ ادارے اور ضروریات تلاش کریں۔"
  },

  "khyber pakhtunkhwa": {
    url: "https://business.kp.gov.pk/",
    label: "KP DASTAK - Asaan Karobar",
    buttonEn: "Explore Online Business Services",
    buttonUr: "آن لائن کاروباری سہولیات دیکھیں",
    noteEn:
      "Explore participating government business registration, licensing and NOC services.",
    noteUr:
      "حکومتی کاروباری رجسٹریشن، لائسنس اور این او سی کی دستیاب آن لائن سہولیات دیکھیں۔"
  },

  balochistan: {
    url: "https://lgrd.gob.pk/",
    label: "Balochistan Local Government Department",
    buttonEn: "Find Licensing Office",
    buttonUr: "لائسنسنگ دفتر تلاش کریں",
    noteEn:
      "Contact the relevant local government authority to confirm the applicable licence and application process.",
    noteUr:
      "متعلقہ مقامی حکومتی ادارے سے لائسنس اور درخواست کے طریقہ کار کی تصدیق کریں۔"
  }
};

function normalizeProvince(value) {
  const province = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ");

  if (province.includes("punjab")) {
    return "punjab";
  }

  if (province.includes("sindh")) {
    return "sindh";
  }

  if (province.includes("balochistan")) {
    return "balochistan";
  }

  if (
    province.includes("khyber") ||
    province === "kpk" ||
    province === "kp"
  ) {
    return "khyber pakhtunkhwa";
  }

  return "";
}

const translations = {
  en: {
    title: "Document Management",
    subtitle:
      "Keep your important work and tax-related documents in one place.",
    back: "Back to Dashboard",
    uploaded: "Uploaded",
    missing: "Not uploaded",
    upload: "Upload document",
    replace: "Replace document",
    download: "Download",
    delete: "Delete",
    allowed: "PDF, JPG, JPEG or PNG · Maximum 5 MB",
    uploading: "Uploading...",
    loading: "Loading documents...",
    empty: "No documents uploaded yet.",
    emptyHint: "Upload your documents to keep your records organized.",
    successUpload: "Document uploaded successfully.",
    successDelete: "Document deleted successfully.",
    confirmDelete: "Are you sure you want to delete this document?",
    invalidType: "Only PDF, JPG, JPEG, and PNG files are allowed.",
    tooLarge: "File size cannot exceed 5 MB.",
    networkError: "Could not connect to the server. Please try again.",
    error: "Something went wrong. Please try again.",
    securityTitle: "Your documents are private",
    securityText:
      "Only your authenticated account can access your uploaded documents.",
    uploadedOn: "Uploaded",
    fileSize: "File size",
    noFile: "No file selected",
    chooseFile: "File requirements",
    disclaimer:
      "Karigar stores documents for record organization only. It does not provide tax advice or file tax returns.",

    applyTitle: "Need to register for an NTN?",
    applyNTN: "Apply for NTN",
    ntnHelp:
      "You can start your income tax registration through the official FBR IRIS portal.",
    ntnNote:
      "You will complete the registration on the FBR website.",

    tradeTitle: "Need a Trade Licence?",
    tradeHelp:
      "Find the official government department responsible for business licensing in your province.",
    tradeNote:
      "Licence requirements depend on your type of work and local authority. Check whether your trade requires a licence before applying.",
    provinceMissing:
      "We could not identify your province. Please update your worker profile.",
    loadingProvince: "Checking your province...",
    openPortal: "Open Government Portal",
    officialPortal: "Official government information portal",
    portalDisclaimer:
      "Karigar redirects you to government websites. Applications are completed directly with the relevant authority."
  },

  ur: {
    title: "دستاویزات کا انتظام",
    subtitle:
      "اپنے کام اور ٹیکس سے متعلق اہم دستاویزات ایک جگہ محفوظ رکھیں۔",
    back: "ڈیش بورڈ پر واپس جائیں",
    uploaded: "اپ لوڈ ہو چکی ہے",
    missing: "اپ لوڈ نہیں ہوئی",
    upload: "دستاویز اپ لوڈ کریں",
    replace: "دستاویز تبدیل کریں",
    download: "ڈاؤن لوڈ",
    delete: "حذف کریں",
    allowed: "PDF، JPG، JPEG یا PNG · زیادہ سے زیادہ 5 MB",
    uploading: "اپ لوڈ ہو رہی ہے...",
    loading: "دستاویزات لوڈ ہو رہی ہیں...",
    empty: "ابھی کوئی دستاویز اپ لوڈ نہیں ہوئی۔",
    emptyHint:
      "اپنا ریکارڈ منظم رکھنے کے لیے دستاویزات اپ لوڈ کریں۔",
    successUpload: "دستاویز کامیابی سے اپ لوڈ ہو گئی۔",
    successDelete: "دستاویز کامیابی سے حذف ہو گئی۔",
    confirmDelete: "کیا آپ واقعی یہ دستاویز حذف کرنا چاہتے ہیں؟",
    invalidType:
      "صرف PDF، JPG، JPEG اور PNG فائلیں قابل قبول ہیں۔",
    tooLarge: "فائل کا سائز 5 MB سے زیادہ نہیں ہو سکتا۔",
    networkError: "سرور سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
    error: "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔",
    securityTitle: "آپ کی دستاویزات محفوظ ہیں",
    securityText:
      "صرف آپ کا تصدیق شدہ اکاؤنٹ اپ لوڈ کی گئی دستاویزات تک رسائی حاصل کر سکتا ہے۔",
    uploadedOn: "اپ لوڈ کی تاریخ",
    fileSize: "فائل کا سائز",
    noFile: "کوئی فائل منتخب نہیں کی گئی",
    chooseFile: "فائل کی ضروریات",
    disclaimer:
      "کاریگر دستاویزات کو صرف ریکارڈ منظم رکھنے کے لیے محفوظ کرتا ہے۔ یہ ٹیکس مشورہ یا ٹیکس ریٹرن فائل نہیں کرتا۔",

    applyTitle: "کیا آپ کو این ٹی این رجسٹر کروانا ہے؟",
    applyNTN: "این ٹی این کے لیے درخواست دیں",
    ntnHelp:
      "آپ ایف بی آر کے سرکاری آئی آر آئی ایس پورٹل کے ذریعے ٹیکس رجسٹریشن شروع کر سکتے ہیں۔",
    ntnNote:
      "آپ رجسٹریشن کا عمل ایف بی آر کی ویب سائٹ پر مکمل کریں گے۔",

    tradeTitle: "کیا آپ کو ٹریڈ لائسنس چاہیے؟",
    tradeHelp:
      "اپنے صوبے میں کاروباری لائسنس جاری کرنے والے سرکاری ادارے کی معلومات حاصل کریں۔",
    tradeNote:
      "لائسنس کی ضروریات آپ کے کام اور مقامی ادارے کے مطابق مختلف ہو سکتی ہیں۔ درخواست دینے سے پہلے تصدیق کریں کہ لائسنس ضروری ہے یا نہیں۔",
    provinceMissing:
      "آپ کے صوبے کی شناخت نہیں ہو سکی۔ براہ کرم اپنی پروفائل اپ ڈیٹ کریں۔",
    loadingProvince: "آپ کا صوبہ چیک کیا جا رہا ہے...",
    openPortal: "سرکاری پورٹل کھولیں",
    officialPortal: "سرکاری معلوماتی پورٹل",
    portalDisclaimer:
      "کاریگر آپ کو سرکاری ویب سائٹس پر بھیجتا ہے۔ درخواست متعلقہ سرکاری ادارے کے ساتھ مکمل کی جاتی ہے۔"
  }
};

function getToken() {
  return localStorage.getItem("taxready_token");
}

async function fetchGuidanceRules() {
  const response = await fetch(`${API_BASE_URL}/guidance/rules`);
  if (!response.ok) throw new Error("rules");
  const data = await response.json();
  return data.rules || [];
}

function ruleFromApi(r) {
  return {
    url: r.url, label: r.label,
    buttonEn: r.button_en, buttonUr: r.button_ur,
    noteEn: r.note_en, noteUr: r.note_ur,
    verified: r.verified, lastVerified: r.last_verified
  };
}

function VerifiedBadge({ rule, isUrdu }) {
  if (!rule) return null;
  if (rule.verified && rule.lastVerified) {
    return (
      <p className="mt-2 text-xs text-emerald-700">
        {isUrdu ? "تصدیق شدہ: " : "Verified on "}{rule.lastVerified}
      </p>
    );
  }
  return (
    <p className="mt-2 text-xs font-semibold text-amber-700">
      {isUrdu
        ? "ابھی تصدیق نہیں ہوئی۔ براہ کرم سرکاری ویب سائٹ پر خود تصدیق کریں۔"
        : "Not verified yet. Please confirm on the official site."}
    </p>
  );
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    ...options.headers
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = "Something went wrong.";

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Keep the default message.
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response;
}

async function fetchDocuments() {
  const response = await apiRequest("/documents/");
  return response.json();
}

async function fetchWorkerProfile() {
  const response = await apiRequest("/profile/me");
  return response.json();
}

async function uploadDocument(documentType, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiRequest(
    `/documents/${documentType}`,
    {
      method: "POST",
      body: formData
    }
  );

  return response.json();
}

async function deleteDocument(documentType) {
  const response = await apiRequest(
    `/documents/${documentType}`,
    {
      method: "DELETE"
    }
  );

  return response.json();
}

async function downloadDocument(documentType, filename) {
  const response = await apiRequest(
    `/documents/${documentType}/download`
  );

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename || `${documentType}-document`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
}

function formatFileSize(bytes) {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString();
}

export default function Documents({ onBack }) {
  const { language, isUrdu } = useLanguage();
  const t = translations[language] || translations.en;

  const [documents, setDocuments] = useState([]);
  const [province, setProvince] = useState("");
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState(null);
  const [downloadingType, setDownloadingType] = useState(null);
  const [deletingType, setDeletingType] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRefs = useRef({});

  async function loadDocuments() {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDocuments();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(err.message || t.networkError);
    } finally {
      setLoading(false);
    }
  }

  async function loadWorkerProvince() {
    setProfileLoading(true);

    try {
      const data = await fetchWorkerProfile();

      const workerProvince =
        data.province ||
        data.profile?.province ||
        "";

      setProvince(normalizeProvince(workerProvince));
    } catch (err) {
      console.error("Could not load worker profile:", err);
      setProvince("");
    } finally {
      setProfileLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
    loadWorkerProvince();
    fetchGuidanceRules().then(setRules).catch(() => setRules([]));
  }, []);

  function findDocument(type) {
    return documents.find(
      (document) => document.document_type === type
    );
  }

  function openFilePicker(type) {
    setError("");
    setSuccess("");
    fileInputRefs.current[type]?.click();
  }

  async function handleUpload(type, event) {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedExtensions = ["pdf", "jpg", "jpeg", "png"];

    if (!allowedExtensions.includes(extension)) {
      setError(t.invalidType);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(t.tooLarge);
      return;
    }

    setError("");
    setSuccess("");
    setUploadingType(type);

    try {
      await uploadDocument(type, file);
      await loadDocuments();
      setSuccess(t.successUpload);
    } catch (err) {
      setError(err.message || t.networkError);
    } finally {
      setUploadingType(null);
    }
  }

  async function handleDownload(type, filename) {
    setError("");
    setSuccess("");
    setDownloadingType(type);

    try {
      await downloadDocument(type, filename);
    } catch (err) {
      setError(err.message || t.networkError);
    } finally {
      setDownloadingType(null);
    }
  }

  async function handleDelete(type) {
    if (!window.confirm(t.confirmDelete)) return;

    setError("");
    setSuccess("");
    setDeletingType(type);

    try {
      await deleteDocument(type);
      await loadDocuments();
      setSuccess(t.successDelete);
    } catch (err) {
      setError(err.message || t.networkError);
    } finally {
      setDeletingType(null);
    }
  }

  const uploadedCount = documents.length;
  const apiTrade = rules.find(
    (r) => r.topic === "trade_license" && r.province === province
  );
  const apiNtn = rules.find((r) => r.topic === "ntn");
  const tradePortal = apiTrade
    ? ruleFromApi(apiTrade)
    : TRADE_LICENSE_PORTALS[province]
    ? { ...TRADE_LICENSE_PORTALS[province], verified: false }
    : null;
  const ntnPortal = apiNtn
    ? ruleFromApi(apiNtn)
    : { ...NTN_PORTAL, verified: false };

  return (
    <div
      className="w-full max-w-6xl mx-auto px-4 py-6 sm:px-6"
      dir={isUrdu ? "rtl" : "ltr"}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
              <FileText size={23} />
            </div>

            <span className="text-sm font-semibold text-emerald-700">
              Karigar
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            {t.title}
          </h1>

          <p className="text-sm text-gray-500 mt-2 max-w-xl">
            {t.subtitle}
          </p>
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-gray-700 transition"
          >
            <ArrowLeft size={17} />
            {t.back}
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">
              {t.uploaded}
            </p>

            <p className="text-3xl font-bold text-gray-900">
              {uploadedCount}
              <span className="text-base text-gray-400 font-medium">
                {" "}/ 3
              </span>
            </p>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <FileCheck2 size={28} />
          </div>
        </div>

        <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${(uploadedCount / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start gap-3 p-4 mb-5 rounded-xl border border-red-200 bg-red-50 text-red-700">
          <AlertCircle size={19} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 p-4 mb-5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
          <CheckCircle2 size={19} className="shrink-0 mt-0.5" />
          <p className="text-sm">{success}</p>
        </div>
      )}

      {/* Document Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {DOCUMENT_TYPES.map((item) => {
          const document = findDocument(item.id);
          const Icon = item.icon;

          const isUploading = uploadingType === item.id;
          const isDownloading = downloadingType === item.id;
          const isDeleting = deletingType === item.id;

          return (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Icon size={24} />
                </div>

                {document ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700">
                    <CheckCircle2 size={14} />
                    {t.uploaded}
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1.5 rounded-full bg-gray-100 text-gray-500">
                    {t.missing}
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-gray-900">
                {isUrdu ? item.ur : item.en}
              </h2>

              <p className="text-sm text-gray-500 mt-2 min-h-10">
                {isUrdu ? item.descriptionUr : item.descriptionEn}
              </p>

              {/* NTN Government Application Guidance */}
              {!document && item.id === "ntn" && (
                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                  <p className="text-sm font-semibold text-blue-900">
                    {t.applyTitle}
                  </p>

                  <p className="mt-2 text-xs text-blue-800">
                    {t.ntnHelp}
                  </p>

                  <a
                    href={ntnPortal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                  >
                    {t.applyNTN}
                    <ExternalLink size={15} />
                  </a>

                  <p className="mt-2 text-xs text-blue-800">
                    {t.ntnNote}
                  </p>
                  <VerifiedBadge rule={ntnPortal} isUrdu={isUrdu} />
                </div>
              )}

              {/* Province-Specific Trade Licence Guidance */}
              {!document && item.id === "trade_license" && (
                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                  <p className="text-sm font-semibold text-blue-900">
                    {t.tradeTitle}
                  </p>

                  <p className="mt-2 text-xs text-blue-800">
                    {t.tradeHelp}
                  </p>

                  {profileLoading ? (
                    <div className="mt-3 flex items-center gap-2 text-sm text-blue-700">
                      <Loader2 size={16} className="animate-spin" />
                      {t.loadingProvince}
                    </div>
                  ) : tradePortal ? (
                    <>
                      <p className="mt-3 text-xs font-semibold text-blue-900">
                        {tradePortal.label}
                      </p>

                      <a
                        href={tradePortal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                      >
                        {isUrdu
                          ? tradePortal.buttonUr
                          : tradePortal.buttonEn}
                        <ExternalLink size={15} />
                      </a>

                      <p className="mt-2 text-xs text-blue-800">
                        {isUrdu
                          ? tradePortal.noteUr
                          : tradePortal.noteEn}
                      </p>
                      <VerifiedBadge rule={tradePortal} isUrdu={isUrdu} />
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-blue-800">
                      {t.provinceMissing}
                    </p>
                  )}

                  <p className="mt-3 text-xs text-blue-700">
                    {t.tradeNote}
                  </p>
                </div>
              )}

              {/* Uploaded Document Details */}
              {document ? (
                <div className="mt-5 p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText
                      size={18}
                      className="text-emerald-600 shrink-0"
                    />

                    <p className="text-sm font-medium text-gray-800 truncate">
                      {document.filename}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-gray-500">
                    <div>
                      <p>{t.fileSize}</p>
                      <p className="font-semibold text-gray-700 mt-1">
                        {formatFileSize(document.file_size)}
                      </p>
                    </div>

                    <div>
                      <p>{t.uploadedOn}</p>
                      <p className="font-semibold text-gray-700 mt-1">
                        {formatDate(document.uploaded_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 p-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 text-center">
                  <UploadCloud
                    size={25}
                    className="mx-auto text-gray-400 mb-2"
                  />
                  <p className="text-xs text-gray-500">
                    {t.empty}
                  </p>
                </div>
              )}

              {/* File Input */}
              <input
                ref={(element) => {
                  fileInputRefs.current[item.id] = element;
                }}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(event) => handleUpload(item.id, event)}
              />

              {/* Document Actions */}
              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  onClick={() => openFilePicker(item.id)}
                  disabled={isUploading || isDeleting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm px-4 py-3 transition"
                >
                  {isUploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <UploadCloud size={17} />
                  )}

                  {isUploading
                    ? t.uploading
                    : document
                      ? t.replace
                      : t.upload}
                </button>

                {document && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleDownload(item.id, document.filename)
                      }
                      disabled={isDownloading || isDeleting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-60 text-gray-700 font-semibold text-sm px-3 py-2.5 transition"
                    >
                      {isDownloading ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Download size={16} />
                      )}
                      {t.download}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={isDeleting || isDownloading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 hover:bg-red-50 disabled:opacity-60 text-red-600 font-semibold text-sm px-3 py-2.5 transition"
                    >
                      {isDeleting ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      {t.delete}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* File Requirements */}
      <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={19}
            className="text-blue-600 shrink-0 mt-0.5"
          />

          <div>
            <p className="font-semibold text-sm text-blue-900">
              {t.chooseFile}
            </p>

            <p className="text-sm text-blue-800 mt-1">
              {t.allowed}
            </p>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
        <div className="flex items-start gap-3">
          <ShieldCheck
            size={21}
            className="text-emerald-700 shrink-0 mt-0.5"
          />

          <div>
            <h3 className="font-semibold text-sm text-emerald-900">
              {t.securityTitle}
            </h3>

            <p className="text-sm text-emerald-800 mt-1">
              {t.securityText}
            </p>
          </div>
        </div>
      </div>

      {/* Application Disclaimer */}
      <p className="text-xs text-gray-400 text-center mt-5 leading-relaxed">
        {t.portalDisclaimer}
      </p>

      {/* Tax Disclaimer */}
      <p className="text-xs text-gray-400 text-center mt-3 leading-relaxed">
        {t.disclaimer}
      </p>

      {/* Loading Indicator */}
      {loading && (
        <div className="fixed bottom-5 right-5 bg-white border border-gray-200 shadow-lg rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-gray-600">
          <Loader2 size={17} className="animate-spin" />
          {t.loading}
        </div>
      )}
    </div>
  );
}
