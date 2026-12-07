import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { fetchTaxEstimate, reminderText } from "../utils/taxText";

/** Dashboard card: filing-date countdown and the most important tax reminders. */
export default function TaxReminderBanner({ onOpen }) {
  const { isUrdu } = useLanguage();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchTaxEstimate().then(setData).catch(() => setData(null));
  }, []);

  if (!data) return null; // never block the dashboard if this cannot load

  const shown = (data.reminders || []).slice(0, 3);

  return (
    <section
      dir={isUrdu ? "rtl" : "ltr"}
      data-testid="tax-banner"
      className="mx-4 mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 md:mx-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-amber-900">
          <CalendarClock size={20} />
          {isUrdu ? "ٹیکس یاد دہانی" : "Tax reminders"}
        </h2>
        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white"
          >
            {isUrdu ? "ٹیکس کا اندازہ دیکھیں" : "See tax estimate"}
          </button>
        )}
      </div>
      <ul className="mt-3 list-disc space-y-1 ps-5 text-sm text-amber-900">
        {shown.map((r) => (
          <li key={r.id}>{reminderText(r, isUrdu)}</li>
        ))}
      </ul>
    </section>
  );
}
