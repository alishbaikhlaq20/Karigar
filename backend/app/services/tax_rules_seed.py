import json
from datetime import date

from sqlalchemy.orm import Session

from app.models.tax_rule import TaxRule

CHECKED = date(2026, 12, 7)

# Raise this when the seed content improves. Rules an admin has edited are never overwritten.
SEED_REV = 4
ADMIN_EDITED = 9999

CARD = "https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf"
FILING_RULES_URL = "https://pkrevenue.com/fbr-makes-tax-return-filing-mandatory-for-wider-range-of-taxpayers-for-ty-2026/"
PENALTY_URL = "https://pkrevenue.com/fbr-tax-return-filing-penalties-2027/"
IRIS_FAQ = "https://www.e.fbr.gov.pk/SOP/IRIS/Iris_FAQs.pdf"
IRIS_PAGE = "https://fbr.gov.pk/categ/file-income-tax-return/51147/80860/71158"

KPMG = "https://assets.kpmg.com/content/dam/kpmgsites/pk/pdf/2026/07/A%20Brief%20of%20Finance%20Act%202026.pdf.coredownload.inline.pdf"
PKREV = "https://pkrevenue.com/fbr-notifies-tax-rates-for-business-individuals-aops-for-tax-year-2027/"
TRIB = "https://tribune.com.pk/story/2635070/fbr-extends-income-tax-return-filing-deadline-to-oct-31"

SEED_RULES = [
    dict(
        key="slabs_business_individual_2027", kind="slabs", tax_year=2027,
        title_en="Income tax rates for business individuals (non-salaried), tax year 2027",
        title_ur="کاروباری افراد (غیر تنخواہ دار) کے لیے انکم ٹیکس کی شرحیں، ٹیکس سال 2027",
        payload={"slabs": [
            {"from": 0, "to": 600000, "fixed": 0, "rate": 0},
            {"from": 600000, "to": 1200000, "fixed": 0, "rate": 0.15},
            {"from": 1200000, "to": 1600000, "fixed": 90000, "rate": 0.20},
            {"from": 1600000, "to": 3200000, "fixed": 170000, "rate": 0.30},
            {"from": 3200000, "to": 5600000, "fixed": 650000, "rate": 0.40},
            {"from": 5600000, "to": None, "fixed": 1610000, "rate": 0.45},
        ]},
        source_url=KPMG,
        source_note=("Tax year 2027 = 1 July 2026 to 30 June 2027. The slabs match KPMG's Finance Act 2026 brief "
                     "and PkRevenue (which cites the FBR notification). KPMG says the Act did not change these "
                     "rates. Not yet read from an FBR primary page."),
        last_verified=CHECKED, verification="cross_checked",
    ),
    dict(
        key="return_deadline", kind="deadline", tax_year=None,
        title_en="Income tax return date for individuals",
        title_ur="افراد کے لیے انکم ٹیکس ریٹرن کی تاریخ",
        payload={"month": 9, "day": 30,
                 "text_en": "The normal date is 30 September after the tax year ends. FBR has extended it before (for tax year 2026 to 15 October, then 31 October 2026), so always check FBR's latest announcement.",
                 "text_ur": "عام تاریخ ٹیکس سال ختم ہونے کے بعد 30 ستمبر ہے۔ ایف بی آر پہلے بھی تاریخ بڑھا چکا ہے (ٹیکس سال 2026 کے لیے 15 اکتوبر، پھر 31 اکتوبر 2026)، اس لیے ایف بی آر کا تازہ اعلان ضرور دیکھیں۔"},
        source_url=TRIB,
        source_note="30 September was the original date for tax year 2026; news reports show FBR extended it to 15 October and then 31 October 2026.",
        last_verified=CHECKED, verification="cross_checked",
    ),
    dict(
        key="who_must_file", kind="info", tax_year=None,
        title_en="Who needs to file a return",
        title_ur="ریٹرن کس کو جمع کرانا ہوتا ہے",
        payload={
            "text_en": "You may have to file a return even if you owe no tax. For tax year 2026 the list included the people below. Check that it still applies for tax year 2027.",
            "text_ur": "آپ کو ٹیکس واجب نہ ہونے پر بھی ریٹرن جمع کرانا پڑ سکتا ہے۔ ٹیکس سال 2026 کی فہرست میں درج ذیل لوگ شامل تھے۔ تصدیق کریں کہ ٹیکس سال 2027 میں بھی یہی لاگو ہے۔",
            "items_en": [
                "People whose taxable income is above the tax-free limit",
                "People who paid tax in either of the last two years",
                "NTN holders",
                "Owners of larger plots or flats, and cars above 1,000cc",
                "Holders of a commercial or industrial electricity connection with yearly bills above Rs 500,000",
                "People registered with a chamber of commerce, trade body or professional body",
                "Individuals with a small business income band (Rs 300,000 to 400,000 was named for tax year 2026)",
            ],
            "items_ur": [
                "وہ لوگ جن کی قابل ٹیکس آمدنی ٹیکس سے مستثنیٰ حد سے زیادہ ہو",
                "جنہوں نے پچھلے دو سالوں میں سے کسی میں ٹیکس دیا ہو",
                "این ٹی این رکھنے والے",
                "بڑے پلاٹ یا فلیٹ کے مالک، اور 1000 سی سی سے بڑی گاڑی والے",
                "تجارتی یا صنعتی بجلی کنکشن والے جن کا سالانہ بل 5 لاکھ روپے سے زیادہ ہو",
                "چیمبر آف کامرس، تاجر تنظیم یا پیشہ ورانہ تنظیم میں رجسٹرڈ لوگ",
                "چھوٹی کاروباری آمدنی کی حد والے افراد (ٹیکس سال 2026 میں 3 لاکھ سے 4 لاکھ روپے کا ذکر تھا)",
            ],
            "seed_rev": SEED_REV},
        source_url=FILING_RULES_URL,
        source_note="From a PkRevenue report on section 114 for tax year 2026. Other reports give slightly different small-income figures, so this is not confirmed for tax year 2027.",
        last_verified=CHECKED, verification="unverified",
    ),
    dict(
        key="atl_info", kind="info", tax_year=None,
        title_en="Active Taxpayer List (ATL)",
        title_ur="ایکٹو ٹیکس پیئر لسٹ (اے ٹی ایل)",
        payload={
            "text_en": "In FBR's withholding card, people who are not on the Active Taxpayer List have tax deducted at double the rate of people who are on it. Getting an NTN and filing on time keeps you on the list.",
            "text_ur": "ایف بی آر کے ودہولڈنگ کارڈ میں، جو لوگ ایکٹو ٹیکس پیئر لسٹ میں نہیں ہوتے ان سے ٹیکس لسٹ والوں کے مقابلے میں دگنی شرح سے کاٹا جاتا ہے۔ این ٹی این بنوانے اور وقت پر ریٹرن جمع کرانے سے آپ لسٹ میں رہتے ہیں۔",
            "seed_rev": SEED_REV},
        source_url=CARD,
        source_note="FBR's own Withholding Tax Rates Card (updated up to 30 June 2026) lists a Non-ATL rate that is double the ATL rate for the payments below.",
        last_verified=CHECKED, verification="official",
    ),
    dict(
        key="withholding_services", kind="info", tax_year=None,
        title_en="Tax clients may deduct from your payments (section 153)",
        title_ur="گاہک آپ کی ادائیگی سے کتنا ٹیکس کاٹ سکتے ہیں (سیکشن 153)",
        payload={
            "text_en": "Some payers must deduct tax when they pay you. The deducted tax is advance tax that counts towards your final tax, so keep the deduction proof and type it into the estimate. Which line applies depends on your work and who pays you. Ask your client or a tax adviser.",
            "text_ur": "کچھ ادائیگی کرنے والوں پر لازم ہے کہ وہ آپ کو ادائیگی کرتے وقت ٹیکس کاٹیں۔ کٹا ہوا ٹیکس پیشگی ٹیکس ہوتا ہے جو آپ کے آخری ٹیکس میں شمار ہوتا ہے، اس لیے کٹوتی کا ثبوت رکھیں اور اندازے میں درج کریں۔ کون سی لائن لاگو ہوگی یہ آپ کے کام اور ادائیگی کرنے والے پر منحصر ہے۔ اپنے گاہک یا ٹیکس ایڈوائزر سے پوچھیں۔",
            "columns_en": ["Kind of payment", "On the list (ATL)", "Not on the list"],
            "columns_ur": ["ادائیگی کی قسم", "لسٹ میں ہوں (اے ٹی ایل)", "لسٹ میں نہ ہوں"],
            "rows": [
                {"en": "IT and IT-enabled services", "ur": "آئی ٹی اور آئی ٹی سے متعلق خدمات", "a": "4%", "b": "8%"},
                {"en": "Independent professionals (for example doctors, lawyers, accountants, software developers)", "ur": "آزاد پیشہ ور (مثلاً ڈاکٹر، وکیل، اکاؤنٹنٹ، سافٹ ویئر ڈویلپر)", "a": "15%", "b": "30%"},
                {"en": "Other services", "ur": "دیگر خدمات", "a": "14%", "b": "28%"},
                {"en": "Contracts (any other case)", "ur": "ٹھیکے (کوئی اور صورت)", "a": "8%", "b": "16%"},
            ],
            "seed_rev": SEED_REV},
        source_url=CARD,
        source_note="Taken from FBR's Withholding Tax Rates Card, updated up to 30 June 2026 as per the Finance Act 2026. The card says the law prevails if there is any difference. It does not name every trade (for example plumbers), so which line applies to you is not confirmed.",
        last_verified=CHECKED, verification="official",
    ),
    dict(
        key="late_filing_penalty", kind="info", tax_year=None,
        title_en="Penalty for filing late",
        title_ur="دیر سے ریٹرن جمع کرانے کا جرمانہ",
        payload={
            "text_en": "Late filing can bring a penalty of the higher of 0.1% of the tax payable or Rs 1,000 for each day of delay, up to 200% of the tax. The penalty is reduced by 75% if you file within one month of the due date, 50% within two months and 25% within three months.",
            "text_ur": "دیر سے ریٹرن جمع کرانے پر جرمانہ ہو سکتا ہے: واجب الادا ٹیکس کا 0.1٪ یا روزانہ 1,000 روپے، جو زیادہ ہو، زیادہ سے زیادہ ٹیکس کا 200٪۔ اگر آپ مقررہ تاریخ کے ایک مہینے کے اندر جمع کرائیں تو جرمانہ 75٪، دو مہینے میں 50٪ اور تین مہینے میں 25٪ کم ہو جاتا ہے۔",
            "seed_rev": SEED_REV},
        source_url=PENALTY_URL,
        source_note="Single source (PkRevenue, 25 October 2026). Not yet checked against the Income Tax Ordinance.",
        last_verified=CHECKED, verification="unverified",
    ),
    dict(
        key="small_trader_scheme", kind="info", tax_year=None,
        title_en="Fixed-tax scheme for small traders",
        title_ur="چھوٹے تاجروں کے لیے مقررہ ٹیکس اسکیم",
        payload={
            "text_en": "The Finance Act 2026 lets FBR set rates and payment methods, including a fixed tax, for small traders and shopkeepers. I could not find the actual amounts, so none are used in the estimate. Ask FBR if this applies to you.",
            "text_ur": "فنانس ایکٹ 2026 ایف بی آر کو اختیار دیتا ہے کہ چھوٹے تاجروں اور دکانداروں کے لیے شرحیں اور ادائیگی کا طریقہ، بشمول مقررہ ٹیکس، طے کرے۔ مجھے اصل رقوم نہیں ملیں، اس لیے اندازے میں استعمال نہیں ہوئیں۔ اگر آپ پر لاگو ہو سکتا ہے تو ایف بی آر سے پوچھیں۔",
            "seed_rev": SEED_REV},
        source_url=KPMG,
        source_note="KPMG's Finance Act 2026 brief states the Board may specify fixed tax for small traders and shopkeepers. No scheme figures were found.",
        last_verified=CHECKED, verification="unverified",
    ),
    dict(
        key="filing_steps", kind="guide", tax_year=None,
        title_en="How to file your return on FBR Iris",
        title_ur="ایف بی آر آئرس پر ریٹرن کیسے جمع کریں",
        payload={
            "steps": [
                {"en": "Get registered. First-time filers must register for income tax first. If you already have an NTN but no Iris login, use the e-enrolment option for registered persons.",
                 "ur": "پہلے رجسٹریشن کروائیں۔ پہلی بار ریٹرن جمع کرانے والوں کو انکم ٹیکس میں رجسٹر ہونا ہوتا ہے۔ اگر این ٹی این ہے مگر آئرس کا لاگ ان نہیں تو رجسٹرڈ افراد کے لیے ای اینرولمنٹ استعمال کریں۔"},
                {"en": "Log in to Iris. Your user ID is your 13-digit CNIC without dashes. You also need your password and PIN from e-enrolment.",
                 "ur": "آئرس میں لاگ ان کریں۔ آپ کا یوزر آئی ڈی 13 ہندسوں کا شناختی کارڈ نمبر بغیر ڈیش کے ہے۔ ای اینرولمنٹ سے ملا پاس ورڈ اور پن بھی چاہیے۔"},
                {"en": "Open the return. Click Declaration, choose Normal Return (Ind/AOP/COY), press Period, enter the tax year, search, then select it.",
                 "ur": "ریٹرن کھولیں۔ Declaration پر کلک کریں، Normal Return (Ind/AOP/COY) منتخب کریں، Period دبائیں، ٹیکس سال لکھیں، تلاش کریں اور منتخب کریں۔"},
                {"en": "Fill in your income and expenses from the menu on the left. Use the totals from your Karigar Reports page. Press Calculate to check the computation.",
                 "ur": "بائیں مینو سے اپنی آمدنی اور اخراجات درج کریں۔ کاریگر کے رپورٹس صفحے کے مجموعے استعمال کریں۔ حساب جانچنے کے لیے Calculate دبائیں۔"},
                {"en": "Fill in the wealth statement (personal assets and liabilities) and make sure the reconciliation shows 0 unreconciled.",
                 "ur": "گوشوارہ اثاثہ جات (ذاتی اثاثے اور واجبات) بھریں اور یقینی بنائیں کہ ریکنسیلی ایشن میں غیر مصالحت شدہ رقم 0 ہو۔"},
                {"en": "Verify with your PIN, then press Submit and confirm. Check that the Submit button is disabled and a submission date appears.",
                 "ur": "اپنے پن سے تصدیق کریں، پھر Submit دبائیں اور تصدیق کریں۔ دیکھ لیں کہ Submit بٹن غیر فعال ہو گیا ہے اور جمع کرانے کی تاریخ نظر آ رہی ہے۔"},
                {"en": "Print or save the PDF copy and keep it with your records.",
                 "ur": "پی ڈی ایف کاپی پرنٹ کریں یا محفوظ کریں اور اپنے ریکارڈ کے ساتھ رکھیں۔"},
            ],
            "seed_rev": SEED_REV},
        source_url=IRIS_FAQ,
        source_note="Built from FBR's Iris FAQs, FBR's file-return page and an older FBR Iris help guide (2014). Screen names may have changed, so follow the on-screen instructions if they differ.",
        last_verified=CHECKED, verification="official",
    ),
]


def _with_rev(rule: dict) -> dict:
    data = dict(rule)
    payload = dict(data["payload"])
    payload.setdefault("seed_rev", SEED_REV)
    data["payload"] = json.dumps(payload, ensure_ascii=False)
    return data


def ensure_tax_seed(db: Session) -> None:
    """Insert missing rules; refresh old seed rules with improved content.
    A rule an admin has edited (seed_rev = ADMIN_EDITED) is never overwritten."""
    existing = {r.key: r for r in db.query(TaxRule).all()}
    changed = False
    for r in SEED_RULES:
        data = _with_rev(r)
        row = existing.get(r["key"])
        if row is None:
            db.add(TaxRule(**data))
            changed = True
            continue
        try:
            rev = json.loads(row.payload).get("seed_rev", 0)
        except (ValueError, AttributeError):
            rev = 0
        if rev < SEED_REV:
            for k, v in data.items():
                setattr(row, k, v)
            changed = True
    if changed:
        db.commit()
