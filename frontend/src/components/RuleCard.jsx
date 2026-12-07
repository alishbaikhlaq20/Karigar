import { ExternalLink } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { longDate } from "../utils/taxText";

const LABELS = {
  en: {
    official: "Official FBR source",
    cross_checked: "Cross-checked, not yet read from an FBR page",
    unverified: "Not verified yet. Please confirm with FBR",
    checked: "Checked on",
    source: "Source",
    note: "About this source",
  },
  ur: {
    official: "ایف بی آر کا سرکاری ماخذ",
    cross_checked: "کئی ذرائع سے ملایا گیا، ایف بی آر کے صفحے سے ابھی نہیں",
    unverified: "ابھی تصدیق نہیں ہوئی۔ ایف بی آر سے تصدیق کریں",
    checked: "تصدیق کی تاریخ",
    source: "ماخذ",
    note: "اس ماخذ کے بارے میں",
  },
};

const COLORS = {
  official: "bg-emerald-50 text-emerald-800",
  cross_checked: "bg-blue-50 text-blue-800",
  unverified: "bg-amber-50 text-amber-800",
};

/** Shows how far a rule can be trusted, when it was checked and where it came from. */
export function RuleBadge({ rule, isUrdu, showNote = false }) {
  const L = isUrdu ? LABELS.ur : LABELS.en;
  const level = COLORS[rule.verification] ? rule.verification : "unverified";
  return (
    <div className="mt-2 text-xs">
      <span className={`inline-block rounded-full px-2.5 py-1 font-semibold ${COLORS[level]}`}>
        {L[level]}
      </span>
      {rule.last_verified && (
        <span className="ms-2 text-slate-500">
          {L.checked} {longDate(rule.last_verified, isUrdu)}
        </span>
      )}
      {rule.source_url && (
        <a
          href={rule.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="ms-2 inline-flex items-center gap-1 text-blue-700 underline"
        >
          {L.source} <ExternalLink size={12} />
        </a>
      )}
      {showNote && rule.source_note && (
        <p className="mt-2 text-slate-500">
          {L.note}: {rule.source_note}
        </p>
      )}
    </div>
  );
}

/** One information rule: a paragraph, an optional bullet list and an optional table. */
export default function RuleCard({ rule }) {
  const { isUrdu } = useLanguage();
  const p = rule.payload || {};
  const items = isUrdu ? p.items_ur : p.items_en;
  const columns = isUrdu ? p.columns_ur : p.columns_en;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="font-semibold text-slate-800">{isUrdu ? rule.title_ur : rule.title_en}</h3>
      <p className="mt-1 text-sm text-slate-600">{isUrdu ? p.text_ur : p.text_en}</p>

      {items?.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-600">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}

      {p.rows?.length > 0 && columns && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} className="py-2 pe-3 text-start font-medium text-slate-500">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.rows.map((row) => (
                <tr key={row.en} className="border-t border-slate-100">
                  <td className="py-2 pe-3">{isUrdu ? row.ur : row.en}</td>
                  <td className="py-2 pe-3 font-semibold">{row.a}</td>
                  <td className="py-2 font-semibold">{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <RuleBadge rule={rule} isUrdu={isUrdu} showNote />
    </div>
  );
}
