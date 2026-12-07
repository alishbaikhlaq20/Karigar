from datetime import date

from sqlalchemy.orm import Session

from app.models.guidance import GuidanceRule

CHECKED = date(2026, 12, 6)

# verified=True only where the link was confirmed from an official page.
# Everything else stays verified=False and the app tells the worker so.
SEED_RULES = [
    dict(
        key="ntn_registration", topic="ntn", province=None,
        label="FBR NTN registration (Iris e-enrolment)",
        button_en="Apply for NTN on FBR", button_ur="ایف بی آر پر این ٹی این کے لیے اپلائی کریں",
        note_en="For individuals the CNIC acts as the NTN. Registration is done online through FBR e-enrolment.",
        note_ur="افراد کے لیے شناختی کارڈ نمبر ہی این ٹی این ہوتا ہے۔ رجسٹریشن ایف بی آر کے آن لائن ای اینرولمنٹ سے ہوتی ہے۔",
        url="https://e.fbr.gov.pk",
        source_url="https://www.fbr.gov.pk/categ/apply-for-ntn/51147/30849/71148",
        last_verified=CHECKED, verified=True,
    ),
    dict(
        key="trade_license_punjab", topic="trade_license", province="punjab",
        label="e-Biz Punjab (official business portal)",
        button_en="Open e-Biz Punjab", button_ur="ای بز پنجاب کھولیں",
        note_en="Punjab's official online portal for business registration and licences.",
        note_ur="کاروباری رجسٹریشن اور لائسنس کے لیے پنجاب کا سرکاری آن لائن پورٹل۔",
        url="https://ebiz.punjab.gov.pk/",
        source_url="https://lahore.punjab.gov.pk/e-biz",
        last_verified=CHECKED, verified=True,
    ),
    dict(
        key="trade_license_sindh", topic="trade_license", province="sindh",
        label="Sindh Business Regulatory Directory",
        button_en="Find Trade Licence", button_ur="ٹریڈ لائسنس تلاش کریں",
        note_en="Sindh Investment Department directory of business licences. It is for information only.",
        note_ur="محکمہ سرمایہ کاری سندھ کی کاروباری لائسنسوں کی ڈائریکٹری۔ یہ صرف معلومات کے لیے ہے۔",
        url="https://business.gos.pk/en/regulatorycatalog",
        source_url="https://business.gos.pk/en/regulatorycatalog",
        last_verified=CHECKED, verified=True,
    ),
    dict(
        key="trade_license_kpk", topic="trade_license", province="khyber pakhtunkhwa",
        label="KP Board of Investment and Trade",
        button_en="Open KP Investment Board", button_ur="کے پی بورڈ آف انویسٹمنٹ کھولیں",
        note_en="Official KP site for business guidance and facilitation. A direct online licence link was not confirmed.",
        note_ur="کاروباری رہنمائی اور سہولت کے لیے کے پی کی سرکاری سائٹ۔ براہ راست آن لائن لائسنس لنک کی تصدیق نہیں ہو سکی۔",
        url="https://kpboit.gov.pk/",
        source_url="https://kpboit.gov.pk/",
        last_verified=CHECKED, verified=True,
    ),
    dict(
        key="trade_license_balochistan", topic="trade_license", province="balochistan",
        label="Balochistan Industries & Commerce services",
        button_en="Open Balochistan Services", button_ur="بلوچستان خدمات کھولیں",
        note_en="No confirmed online licence portal for Balochistan. Ask your local municipal office or the Business Facilitation Centre.",
        note_ur="بلوچستان کے لیے آن لائن لائسنس پورٹل کی تصدیق نہیں ہوئی۔ اپنے مقامی بلدیاتی دفتر یا بزنس فیسیلیٹیشن سینٹر سے پوچھیں۔",
        url="https://industries.balochistan.gov.pk/?p=51",
        source_url=None, last_verified=None, verified=False,
    ),
]


def ensure_seed(db: Session) -> None:
    """Insert missing rules by key. Never overwrites rules an admin has edited."""
    existing = {k for (k,) in db.query(GuidanceRule.key).all()}
    added = False
    for r in SEED_RULES:
        if r["key"] not in existing:
            db.add(GuidanceRule(**r))
            added = True
    if added:
        db.commit()
