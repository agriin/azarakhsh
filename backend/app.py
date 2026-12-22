import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from openai import (
    AsyncOpenAI,
    AuthenticationError,
    RateLimitError,
    APIConnectionError,
    APIStatusError,
)

# ==========================================
# 1. CONFIGURATION
# ==========================================

# کلید OpenAI از متغیر محیطی خوانده می‌شود؛ در صورت عدم وجود، روی پایگاه دانش سوئیچ می‌کند
API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
MODEL_NAME = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

app = FastAPI(
    title="Azarakhsh AI Core",
    description="Smart Cybersecurity AI Engine",
    version="2.4.0"
)

# ==========================================
# 2. CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# 3. OPENAI CLIENT & KNOWLEDGE BASE
# ==========================================

client = None
if API_KEY and API_KEY != "*******":
    try:
        client = AsyncOpenAI(
            api_key=API_KEY,
            timeout=45.0,
            max_retries=2,
        )
    except Exception:
        client = None

KNOWLEDGE_BASE = {
    "کیف پول": "کیف‌پول‌های سرد (Hardware / Cold Wallets) مانند Ledger و Trezor کلیدهای خصوصی را به شکل ۱۰۰٪ ایزوله از شبکه نگهداری می‌کنند. توصیه آذرخش: هرگز عبارت بازیابی (Seed Phrase) را در نرم‌افزارهای یادداشت، تلگرام یا اسکرین‌شات ذخیره نکنید؛ تنها نسخه فیزیکی آفلاین معتبر است.",
    "فیشینگ": "حملات فیشینگ (Phishing) از طریق شبیه‌سازی درگاه‌ها، ایمیل‌های جعلی و سایت‌های نام‌دامنه گمراه‌کننده رخ می‌دهند. همواره هش دامنه، SSL Certificate و تطابق دقیق URL را پیش از اتصال ولت بررسی کنید.",
    "مسموم سازی": "حمله مسموم‌سازی آدرس (Address Poisoning): مهاجم تراکنشی با کارمزد ناچیز از آدرسی با کاراکترهای ابتدایی و انتهایی مشابه ولت شما ارسال می‌کند تا در تاریخچه ثبت شود. همیشه آدرس مقصد را حرف‌به‌حرف مطابقت دهید و هرگز از History کپی نکنید.",
    "قرارداد هوشمند": "پیش از تأیید تراکنش‌های متصل به dAppها، مجوزهای دسترسی (Token Approvals) را محدود به مبلغ دقیق تراکنش کنید و هرگز اجازه دسترسی 'Unlimited / Infinite' به قراردادهای تاییدنشده ندهید.",
    "آذرخش": "سامانه دفاعی آذرخش، پلتفرم بومی تحلیل هوشمند آسیب‌پذیری‌های وب۳، مانیتورینگ بلادرنگ تراکنش‌های مشکوک و آموزش سناریومحور تدابیر امنیتی کریپتو است.",
    "ارز": "ارزهای دیجیتال دارایی‌های رمزنگاری‌شده بر پایه دفاتر کل توزیع‌شده (بلاک‌چین) هستند. پایه امنیت آنها عدم تمرکز، رمزنگاری نامتقارن (کلید عمومی و خصوصی) و الگوریتم‌های اجماع است.",
    "بلاک چین": "بلاک‌چین یک دیتابیس غیرمتمرکز، تغییرناپذیر و شفاف است که به وسیله گره‌های مستقل (Nodes) از طریق رمزنگاری اعتبارسنجی و نگهداری می‌شود.",
    "هک": "بیش از ۸۰ درصد نفوذها در حوزه کریپتو ناشی از خطای مهندسی اجتماعی و خطای انسانی کاربر است، نه شکست الگوریتم رمزنگاری بلاک‌چین.",
    "هوش مصنوعی": "هسته هوش مصنوعی آذرخش (AI Core) با پایش ناهنجاری‌های شبکه و تحلیل امضای تراکنش‌های مشکوک، تهدیدات امنیتی را به صورت بلادرنگ پیش‌بینی و خنثی می‌کند.",
    "امنیت": "امنیت سایبری در بلاک‌چین بر سه اصل محرمانگی، یکپارچگی و دسترس‌پذیری استوار است. در آذرخش لایه‌های امنیتی از سطح کلاینت تا قرارداد هوشمند پایش می‌شوند."
}

# ==========================================
# 4. REQUEST MODEL
# ==========================================

class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=10000
    )

# ==========================================
# 5. SYSTEM PROMPT
# ==========================================

SYSTEM_PROMPT = """
تو هسته هوشمند پلتفرم امنیت سایبری آذرخش هستی.
نام تو Azarakhsh AI Core است.
وظیفه تو پاسخ‌دهی تخصصی، دقیق، ساختاریافته و کاربردی به زبان فارسی در زمینه امنیت سایبری و بلاک‌چین است.
حوزه‌های تخصصی:
1. امنیت ارزهای دیجیتال و بلاک‌چین
2. معماری شبکه‌های بلاک‌چینی
3. حملات سایبری و روش‌های شناسایی آن‌ها
4. فیشینگ و مهندسی اجتماعی
5. امنیت کیف‌پول‌های دیجیتال
6. کلیدهای خصوصی و عبارت بازیابی
7. کیف‌پول‌های سرد و سخت‌افزاری
8. قراردادهای هوشمند و آسیب‌پذیری‌های امنیتی
9. هوش مصنوعی در تشخیص تهدیدات
10. مکانیزم‌های دفاعی و مانیتورینگ شبکه

قوانین پاسخ‌دهی:
- همیشه به زبان فارسی پاسخ بده.
- پاسخ‌ها دقیق، حرفه‌ای و قابل فهم باشند.
- برای موضوعات پیچیده از تیتر و فهرست استفاده کن.
- امنیت دارایی و اطلاعات کاربران را در اولویت قرار بده.
- هرگز کلید خصوصی یا عبارت بازیابی کاربر را نپرس.
"""

# ==========================================
# 6. SECURITY MODULES
# ==========================================

SECURITY_MODULES = [
    {"module": 1, "topic": "معماری بلاک‌چین و امضای دیجیتال", "status": "Active"},
    {"module": 2, "topic": "بحران امنیت سنتی و وب ۲", "status": "Active"},
    {"module": 3, "topic": "تکامل حملات سایبری نوین", "status": "Active"},
    {"module": 4, "topic": "فیشینگ و مهندسی اجتماعی", "status": "Active"},
    {"module": 5, "topic": "بدافزارها و امنیت کلیپ‌بورد", "status": "Active"},
    {"module": 6, "topic": "کیف‌پول سرد و ایزولاسیون کلیدها", "status": "Active"},
    {"module": 7, "topic": "قراردادهای هوشمند و مجوزهای مشکوک", "status": "Active"},
    {"module": 8, "topic": "سیستم دفاعی آذرخش و مانیتورینگ", "status": "Active"}
]

# ==========================================
# 7. HEALTH CHECK
# ==========================================

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "system": "Azarakhsh AI Core",
        "version": "2.4.0",
        "ai_configured": client is not None,
        "active_modules": len(SECURITY_MODULES)
    }

# ==========================================
# 8. MODULE API
# ==========================================

@app.get("/api/modules")
async def get_modules():
    return {
        "modules": SECURITY_MODULES,
        "total": len(SECURITY_MODULES)
    }

# ==========================================
# 9. AI CHAT ENGINE
# ==========================================

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    user_msg = request.message.strip()

    if not user_msg:
        return {"reply": "پیامی برای تحلیل دریافت نشد."}

    # اولویت ۱: ارسال به OpenAI در صورت وجود کلید و کلاینت فعال
    if client is not None:
        try:
            completion = await client.chat.completions.create(
                model=MODEL_NAME,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_msg}
                ],
                temperature=0.6,
                max_tokens=800
            )
            answer = completion.choices[0].message.content
            if answer:
                return {
                    "reply": answer,
                    "system": "Azarakhsh AI Core",
                    "status": "success"
                }
        except (AuthenticationError, RateLimitError, APIConnectionError, APIStatusError, Exception):
            pass

    # اولویت ۲: پاسخ تخصصی و بدون باگ از پایگاه دانش آذرخش
    for keyword, response in KNOWLEDGE_BASE.items():
        if keyword in user_msg:
            return {
                "reply": response,
                "system": "Azarakhsh AI Core",
                "status": "knowledge_base"
            }

    # پاسخ پیش‌فرض هوشمند
    return {
        "reply": "🔒 هسته هوشمند آذرخش در حال پایش فعال است. لطفاً پرسش خود را پیرامون مفاهیمی مانند 'کیف پول'، 'فیشینگ'، 'قرارداد هوشمند'، 'بلاک چین' یا 'ارز دیجیتال' مطرح فرمایید.",
        "system": "Azarakhsh AI Core",
        "status": "fallback"
    }

# ==========================================
# 10. STATIC FILES & ROOT SERVING
# ==========================================

# با این دستور تمام فرانت‌اند (index.html, style.css, script.js) به صورت خودکار در صفحه اصلی بالا می‌آید
app.mount("/", StaticFiles(directory="static", html=True), name="static")
