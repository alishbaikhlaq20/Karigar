// Voice / text entry parser for Karigar.
//
// Turns a sentence in Urdu, Roman Urdu or English such as
//   "پائپ پر دو ہزار روپے خرچ ہوئے"
//   "ahmed se paanch hazar rupay mile"
// into { type, amount, category, date }.
//
// Nothing is saved from here. The page always shows the result to the
// worker to confirm or correct first.

const UNITS = {};

function add(value, words) {
  words.split(" ").forEach((w) => {
    if (w) UNITS[w] = value;
  });
}

// ---- Urdu script 0-99 ----
add(0, "صفر");
add(1, "ایک اک");
add(2, "دو");
add(3, "تین");
add(4, "چار");
add(5, "پانچ پانچ");
add(6, "چھ چھے");
add(7, "سات");
add(8, "آٹھ");
add(9, "نو");
add(10, "دس");
add(11, "گیارہ");
add(12, "بارہ");
add(13, "تیرہ");
add(14, "چودہ");
add(15, "پندرہ");
add(16, "سولہ");
add(17, "سترہ");
add(18, "اٹھارہ");
add(19, "انیس انّیس");
add(20, "بیس");
add(21, "اکیس");
add(22, "بائیس");
add(23, "تئیس");
add(24, "چوبیس");
add(25, "پچیس");
add(26, "چھبیس چھببیس");
add(27, "ستائیس");
add(28, "اٹھائیس");
add(29, "انتیس");
add(30, "تیس");
add(31, "اکتیس");
add(32, "بتیس");
add(33, "تینتیس");
add(34, "چونتیس");
add(35, "پینتیس");
add(36, "چھتیس");
add(37, "سینتیس");
add(38, "اڑتیس");
add(39, "انتالیس");
add(40, "چالیس");
add(41, "اکتالیس");
add(42, "بیالیس");
add(43, "تینتالیس");
add(44, "چوالیس");
add(45, "پینتالیس");
add(46, "چھیالیس");
add(47, "سینتالیس");
add(48, "اڑتالیس");
add(49, "انچاس");
add(50, "پچاس");
add(51, "اکیاون");
add(52, "باون");
add(53, "ترپن");
add(54, "چوون");
add(55, "پچپن");
add(56, "چھپن");
add(57, "ستاون");
add(58, "اٹھاون");
add(59, "انسٹھ");
add(60, "ساٹھ");
add(61, "اکسٹھ");
add(62, "باسٹھ");
add(63, "تریسٹھ");
add(64, "چونسٹھ");
add(65, "پینسٹھ");
add(66, "چھیاسٹھ");
add(67, "سڑسٹھ");
add(68, "اڑسٹھ");
add(69, "انہتر");
add(70, "ستر");
add(71, "اکھتر");
add(72, "بہتر");
add(73, "تہتر");
add(74, "چوہتر");
add(75, "پچھتر");
add(76, "چھہتر");
add(77, "ستتر");
add(78, "اٹھہتر");
add(79, "اناسی");
add(80, "اسی");
add(81, "اکیاسی");
add(82, "بیاسی");
add(83, "تراسی");
add(84, "چوراسی");
add(85, "پچاسی");
add(86, "چھیاسی");
add(87, "ستاسی");
add(88, "اٹھاسی");
add(89, "نواسی");
add(90, "نوے");
add(91, "اکانوے");
add(92, "بانوے");
add(93, "ترانوے");
add(94, "چورانوے");
add(95, "پچانوے");
add(96, "چھیانوے");
add(97, "ستانوے");
add(98, "اٹھانوے");
add(99, "ننانوے");

// ---- Fractions ----
add(1.5, "ڈیڑھ derh dedh");
add(2.5, "ڈھائی dhai dhaai");
add(1.25, "سوا sawa");

// ---- Roman Urdu / English (common ones) ----
add(1, "ek aik one");
add(2, "do two");
add(3, "teen three");
add(4, "char chaar four");
add(5, "panch paanch pach five");
add(6, "chay chhe che chhay six");
add(7, "saat sat seven");
add(8, "aath ath eight");
add(9, "nau nao nine");
add(10, "das dus ten");
add(11, "gyarah gyara eleven");
add(12, "barah bara twelve");
add(13, "terah tera");
add(14, "chaudah chauda");
add(15, "pandrah pandra");
add(16, "solah sola");
add(17, "satrah satra");
add(18, "atharah athara");
add(19, "unees unnees");
add(20, "bees twenty");
add(25, "pachees pachchis");
add(30, "tees thirty");
add(40, "chalis chaalis forty");
add(50, "pachas pachaas fifty");
add(60, "saath sath sixty");
add(70, "sattar seventy");
add(75, "pachattar");
add(80, "assi eighty");
add(90, "nabbe ninety");

const HALF_WORDS = new Set(["ساڑھے", "sarhe", "saarhe", "sade", "saray"]);
const HUNDRED = new Set(["سو", "sau", "hundred"]);
const MULTIPLIERS = {
  ہزار: 1000,
  hazar: 1000,
  hazaar: 1000,
  hajar: 1000,
  thousand: 1000,
  لاکھ: 100000,
  lakh: 100000,
  lac: 100000,
  کروڑ: 10000000,
  crore: 10000000,
  karor: 10000000,
};
const JOINERS = new Set(["اور", "aur", "and"]);
const CURRENCY = new Set([
  "روپے",
  "روپیہ",
  "روپئے",
  "روپیے",
  "rs",
  "rs.",
  "rupay",
  "rupaye",
  "rupee",
  "rupees",
  "rupey",
]);

// ---- Intent words ----
const INCOME_WORDS = [
  "ملے", "ملا", "ملی", "ملیں", "وصول", "آمدنی", "کمائی", "کمایا", "کمائے", "آئے", "آیا", "آئی",
  "mile", "mila", "mili", "wasool", "wasul", "received", "earned", "income", "aaye", "aya",
];
const EXPENSE_WORDS = [
  "خرچ", "خرچہ", "خرچے", "خریدا", "خریدی", "خریدے", "خریدیں", "لگے", "لگا", "لگی", "ادا",
  "kharcha", "kharch", "kharida", "kharide", "kharidi", "laga", "lage", "lagi", "spent",
  "bought", "expense", "paid", "ada",
];

const CATEGORY_RULES = [
  // order matters: the first matching rule wins
  ["Helper Wages", ["مزدور", "ہیلپر", "مددگار", "اجرت", "دیہاڑی", "helper", "mazdoor", "mazdur", "wages", "dihari"]],
  ["Rent", ["دکان", "مکان", "rent", "dukan"]],
  ["Transport", ["پیٹرول", "ڈیزل", "رکشہ", "ٹیکسی", "سفر", "آمدورفت", "بس", "کرایہ", "petrol", "diesel", "rickshaw", "taxi", "fuel", "transport", "safar", "kiraya", "kiraaya"]],
  ["Mobile", ["موبائل", "ایزی", "ریچارج", "انٹرنیٹ", "mobile", "recharge", "internet", "easyload", "load"]],
  ["Utilities", ["بجلی", "گیس", "بل", "bijli", "gas", "bill", "utility"]],
  ["Repairs", ["مرمت", "repair", "marammat"]],
  ["Tools", ["اوزار", "ڈرل", "پانا", "مشین", "tool", "tools", "drill", "ozar", "machine"]],
  ["Materials", ["پائپ", "تار", "سامان", "مٹیریل", "سیمنٹ", "پینٹ", "ٹائل", "نل", "pipe", "wire", "samaan", "saman", "material", "cement", "paint", "tile", "tap"]],
];

const URDU_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalize(text) {
  let out = String(text || "");
  out = out.replace(/[۰-۹]/g, (d) => String(URDU_DIGITS.indexOf(d)));
  out = out.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
  out = out.replace(/(\d),(?=\d{3})/g, "$1"); // 5,000 -> 5000
  out = out.replace(/(\d)\s*[kK]\b/g, "$1 ہزار"); // 5k -> 5 ہزار
  out = out.replace(/(\d)(?=[^\d\s.,])/g, "$1 "); // 5ہزار -> 5 ہزار
  out = out.replace(/([^\d\s.,])(?=\d)/g, "$1 ");
  out = out.replace(/[۔،,!?؟"'()]/g, " ");
  return out.toLowerCase().replace(/\s+/g, " ").trim();
}

function tokenType(tok) {
  if (/^\d+$/.test(tok)) return "digits";
  if (HALF_WORDS.has(tok)) return "half";
  if (HUNDRED.has(tok)) return "hundred";
  if (MULTIPLIERS[tok]) return "mult";
  if (Object.prototype.hasOwnProperty.call(UNITS, tok)) return "unit";
  return null;
}

// Read the number out of a run of tokens.
function evaluate(run) {
  let total = 0;
  let cur = 0;
  let half = false;
  for (const tok of run) {
    const type = tokenType(tok);
    if (type === "digits") {
      cur += Number(tok);
    } else if (type === "half") {
      half = true;
    } else if (type === "unit") {
      let v = UNITS[tok];
      if (half) {
        v += 0.5;
        half = false;
      }
      cur += v;
    } else if (type === "hundred") {
      cur = (cur || 1) * 100;
    } else if (type === "mult") {
      total += (cur || 1) * MULTIPLIERS[tok];
      cur = 0;
    }
  }
  return Math.round(total + cur);
}

// Find every run of number words/digits in the sentence.
function findNumbers(tokens) {
  const runs = [];
  let i = 0;
  while (i < tokens.length) {
    if (!tokenType(tokens[i])) {
      i += 1;
      continue;
    }
    const start = i;
    let end = i;
    while (end + 1 < tokens.length) {
      const next = tokens[end + 1];
      if (tokenType(next)) {
        end += 1;
      } else if (
        JOINERS.has(next) &&
        end + 2 < tokens.length &&
        tokenType(tokens[end + 2])
      ) {
        end += 2;
      } else {
        break;
      }
    }
    const run = tokens.slice(start, end + 1).filter((t) => !JOINERS.has(t));
    const value = evaluate(run);
    if (value > 0) runs.push({ value, start, end });
    i = end + 1;
  }
  return runs;
}

function pickAmount(tokens, runs) {
  if (runs.length === 0) return null;
  // A number next to "rupees" is the amount; otherwise the biggest number.
  const withCurrency = runs.find(
    (r) =>
      CURRENCY.has(tokens[r.end + 1] || "") ||
      CURRENCY.has(tokens[r.start - 1] || "")
  );
  if (withCurrency) return withCurrency.value;
  return runs.reduce((a, b) => (b.value > a.value ? b : a)).value;
}

function includesAny(tokens, list) {
  return tokens.some((t) => list.some((w) => t === w));
}

function detectType(tokens) {
  // Words like "received" are strong; if both kinds appear, income wins.
  if (includesAny(tokens, INCOME_WORDS)) return "income";
  if (includesAny(tokens, EXPENSE_WORDS)) return "expense";
  return null;
}

function detectCategory(tokens) {
  for (const [name, words] of CATEGORY_RULES) {
    if (includesAny(tokens, words)) return name;
  }
  return "Other";
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function toISO(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function detectDate(tokens, today) {
  const base = today ? new Date(today) : new Date();
  let back = 0;
  if (includesAny(tokens, ["پرسوں", "parson", "parsoon"])) back = 2;
  else if (includesAny(tokens, ["کل", "kal", "yesterday"])) back = 1;
  base.setDate(base.getDate() - back);
  return toISO(base);
}

export function parseVoiceEntry(text, today) {
  const clean = normalize(text);
  const tokens = clean.split(" ").filter(Boolean);
  const amount = pickAmount(tokens, findNumbers(tokens));
  const type = detectType(tokens);

  return {
    text: String(text || "").trim(),
    type, // "income" | "expense" | null (worker must choose)
    amount, // whole rupees, or null
    category: type === "income" ? "Work Income" : detectCategory(tokens),
    date: detectDate(tokens, today),
  };
}

export const EXPENSE_CATEGORIES = [
  "Materials",
  "Transport",
  "Tools",
  "Utilities",
  "Rent",
  "Mobile",
  "Repairs",
  "Helper Wages",
  "Other",
];
