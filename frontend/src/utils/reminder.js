// Builds a polite payment-reminder message for a customer.
// The worker reviews it and sends it themselves (Karigar never sends messages).

const rs = (value, urdu = false) => {
  const number = Number(value || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  });
  // In Urdu text the amount reads better as "10,000 روپے"
  return urdu ? `${number} روپے` : `Rs. ${number}`;
};

export function buildReminder(job, language) {
  const client = job.client_name;
  const trade = job.trade_type;
  const urdu = language === "ur";
  const agreed = rs(job.agreed_amount, urdu);
  const received = rs(job.total_received, urdu);
  const outstanding = rs(job.outstanding_amount, urdu);
  const hasReceived = Number(job.total_received || 0) > 0;

  if (language === "ur") {
    return hasReceived
      ? `السلام علیکم ${client}،\n${trade} کے کام کی طے شدہ رقم ${agreed} میں سے ${received} موصول ہو چکی ہے۔ باقی رقم ${outstanding} ابھی ادا ہونی ہے۔ براہ کرم اپنی سہولت کے مطابق ادا کر دیں۔ شکریہ۔`
      : `السلام علیکم ${client}،\n${trade} کے کام کی رقم ${outstanding} ابھی ادا ہونی ہے۔ براہ کرم اپنی سہولت کے مطابق ادا کر دیں۔ شکریہ۔`;
  }

  if (language === "roman") {
    return hasReceived
      ? `Assalam o Alaikum ${client},\n${trade} ke kaam ki tay shuda raqam ${agreed} mein se ${received} mil chuki hai. Baqi raqam ${outstanding} abhi ada honi hai. Meharbani karke apni suhoolat ke mutabiq ada kar dein. Shukriya.`
      : `Assalam o Alaikum ${client},\n${trade} ke kaam ki raqam ${outstanding} abhi ada honi hai. Meharbani karke apni suhoolat ke mutabiq ada kar dein. Shukriya.`;
  }

  return hasReceived
    ? `Assalam o Alaikum ${client},\nThis is a gentle reminder about the ${trade} job. ${received} of the agreed ${agreed} has been received, and ${outstanding} is still pending. Please pay when convenient. Thank you.`
    : `Assalam o Alaikum ${client},\nThis is a gentle reminder that ${outstanding} for the ${trade} job is still pending. Please pay when convenient. Thank you.`;
}

// Turns a Pakistani mobile number into the international form WhatsApp needs.
// Returns null when the number does not look valid.
export function normalizePkPhone(phone) {
  if (!phone) return null;

  let digits = String(phone).replace(/\D/g, "");

  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "92" + digits.slice(1);

  // Pakistani mobile: 92 + 3XXXXXXXXX (12 digits in total)
  if (/^923\d{9}$/.test(digits)) return digits;

  return null;
}

export function whatsappLink(phone, text) {
  const number = normalizePkPhone(phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
