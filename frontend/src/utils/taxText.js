// Words for the tax reminders. The server sends ids and numbers; the texts live here
// so they can be shown in English or Urdu.

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function fetchTaxEstimate(taxYear) {
  const token = localStorage.getItem("taxready_token");
  if (!token) throw new Error("login");
  const query = taxYear ? `?tax_year=${taxYear}` : "";
  const res = await fetch(`${API_BASE_URL}/tax/estimate${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) throw new Error("notfound");
  if (!res.ok) throw new Error("failed");
  return res.json();
}

export function rs(value) {
  return `Rs ${Math.round(Number(value || 0)).toLocaleString("en-PK")}`;
}

export function longDate(iso, isUrdu) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(isUrdu ? "ur-PK" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function reminderText(reminder, isUrdu) {
  const p = reminder.params || {};
  switch (reminder.id) {
    case "deadline":
      return isUrdu
        ? `ٹیکس سال ${p.tax_year} کا ریٹرن عام طور پر ${longDate(p.due_date, true)} تک جمع کرانا ہوتا ہے (${p.days_left} دن باقی)۔ ایف بی آر تاریخ بڑھا بھی سکتا ہے، اس لیے تازہ اعلان دیکھیں۔`
        : `Your tax year ${p.tax_year} return is normally due by ${longDate(p.due_date, false)} (${p.days_left} days left). FBR sometimes extends the date, so check its latest announcement.`;
    case "no_ntn":
      return isUrdu
        ? "آپ نے ابھی این ٹی این درج نہیں کیا۔ دستاویزات کے صفحے سے این ٹی این کے لیے اپلائی کریں اور ریکارڈ اپ لوڈ کریں۔"
        : "No NTN recorded yet. Use the Documents page to apply for an NTN and upload it.";
    case "no_income":
      return isUrdu
        ? "اس ٹیکس سال میں ابھی کوئی آمدنی درج نہیں۔ اپنا کام اور وصولیاں درج کرتے رہیں تاکہ اندازہ بن سکے۔"
        : "No income recorded in this tax year yet. Keep recording your work and payments so an estimate can be made.";
    case "near_limit":
      return isUrdu
        ? `آپ کی آمدنی ٹیکس سے مستثنیٰ حد (${rs(p.limit)}) کے قریب ہے۔ اگلے مہینوں پر نظر رکھیں۔`
        : `Your income is close to the tax-free limit (${rs(p.limit)}). Watch the coming months.`;
    case "over_limit":
      return isUrdu
        ? `آپ کی آمدنی ٹیکس سے مستثنیٰ حد (${rs(p.limit)}) سے اوپر ہے۔ ریٹرن اور ایڈوانس ٹیکس کے بارے میں ایف بی آر یا ٹیکس ایڈوائزر سے پوچھیں۔`
        : `Your income is above the tax-free limit (${rs(p.limit)}). Ask FBR or a tax adviser about filing and any advance tax.`;
    default:
      return "";
  }
}

export async function fetchTaxRules() {
  const res = await fetch(`${API_BASE_URL}/tax/rules`);
  if (!res.ok) throw new Error("failed");
  return (await res.json()).rules || [];
}

function pad(n) {
  return String(n).padStart(2, "0");
}

/** A calendar file (.ics) that reminds 30 days and 7 days before the filing date. */
export function buildCalendarFile(deadline, isUrdu) {
  const due = new Date(`${deadline.due_date}T00:00:00`);
  const next = new Date(due);
  next.setDate(next.getDate() + 1);
  const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const now = new Date();
  const stamp =
    `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}` +
    `T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
  const title = isUrdu
    ? `انکم ٹیکس ریٹرن کی تاریخ (ٹیکس سال ${deadline.tax_year})`
    : `Income tax return due (tax year ${deadline.tax_year})`;
  const note = isUrdu
    ? "عام تاریخ۔ ایف بی آر تاریخ بڑھا سکتا ہے، تازہ اعلان دیکھیں۔"
    : "Normal due date. FBR may extend it, so check the latest announcement.";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Karigar//Tax reminder//EN",
    "BEGIN:VEVENT",
    `UID:karigar-ty${deadline.tax_year}@karigar.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(due)}`,
    `DTEND;VALUE=DATE:${ymd(next)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${note}`,
    "BEGIN:VALARM",
    "TRIGGER:-P30D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${title}`,
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-P7D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${title}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function downloadCalendar(deadline, isUrdu) {
  const blob = new Blob([buildCalendarFile(deadline, isUrdu)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tax-return-due-${deadline.tax_year}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** A WhatsApp message the worker can send to themselves or a family member. */
export function whatsappReminderLink(deadline, isUrdu) {
  const text = isUrdu
    ? `یاد دہانی: ٹیکس سال ${deadline.tax_year} کا انکم ٹیکس ریٹرن عام طور پر ${longDate(deadline.due_date, true)} تک جمع کرانا ہے۔ ایف بی آر کا تازہ اعلان دیکھ لیں۔`
    : `Reminder: my tax year ${deadline.tax_year} income tax return is normally due by ${longDate(deadline.due_date, false)}. Check FBR's latest announcement.`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
