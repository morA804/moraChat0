import { Country, PlanDetails, PlanType } from './types';

export const COUNTRIES: Country[] = [
  // Top Priority
  { name: 'مصر', code: 'EG', flag: '🇪🇬', currency: 'ج.م', currencyFactor: 50 },
  { name: 'الولايات المتحدة', code: 'US', flag: '🇺🇸', currency: '$', currencyFactor: 1 },
  { name: 'السعودية', code: 'SA', flag: '🇸🇦', currency: 'ر.س', currencyFactor: 3.75 },
  
  // Mixed Arab & International
  { name: 'الإمارات', code: 'AE', flag: '🇦🇪', currency: 'د.إ', currencyFactor: 3.67 },
  { name: 'ألمانيا', code: 'DE', flag: '🇩🇪', currency: '€', currencyFactor: 0.92 },
  { name: 'الكويت', code: 'KW', flag: '🇰🇼', currency: 'د.ك', currencyFactor: 0.31 },
  { name: 'فرنسا', code: 'FR', flag: '🇫🇷', currency: '€', currencyFactor: 0.92 },
  { name: 'قطر', code: 'QA', flag: '🇶🇦', currency: 'ر.ق', currencyFactor: 3.64 },
  { name: 'إيطاليا', code: 'IT', flag: '🇮🇹', currency: '€', currencyFactor: 0.92 },
  { name: 'البحرين', code: 'BH', flag: '🇧🇭', currency: 'د.ب', currencyFactor: 0.38 },
  { name: 'إسبانيا', code: 'ES', flag: '🇪🇸', currency: '€', currencyFactor: 0.92 },
  { name: 'عمان', code: 'OM', flag: '🇴🇲', currency: 'ر.ع', currencyFactor: 0.38 },
  { name: 'هولندا', code: 'NL', flag: '🇳🇱', currency: '€', currencyFactor: 0.92 },
  { name: 'الأردن', code: 'JO', flag: '🇯🇴', currency: 'د.ا', currencyFactor: 0.71 },
  { name: 'بلجيكا', code: 'BE', flag: '🇧🇪', currency: '€', currencyFactor: 0.92 },
  { name: 'العراق', code: 'IQ', flag: '🇮🇶', currency: 'د.ع', currencyFactor: 1310 },
  { name: 'السويد', code: 'SE', flag: '🇸🇪', currency: 'kr', currencyFactor: 10.4 },
  { name: 'الجزائر', code: 'DZ', flag: '🇩🇿', currency: 'د.ج', currencyFactor: 134 },
  { name: 'النمسا', code: 'AT', flag: '🇦🇹', currency: '€', currencyFactor: 0.92 },
  { name: 'المغرب', code: 'MA', flag: '🇲🇦', currency: 'د.م', currencyFactor: 10 },
  { name: 'بولندا', code: 'PL', flag: '🇵🇱', currency: 'zł', currencyFactor: 3.9 },
  
  // Rest of Arab Countries
  { name: 'فلسطين', code: 'PS', flag: '🇵🇸', currency: 'شيكل', currencyFactor: 3.7 },
  { name: 'سوريا', code: 'SY', flag: '🇸🇾', currency: 'ل.س', currencyFactor: 13000 },
  { name: 'لبنان', code: 'LB', flag: '🇱🇧', currency: 'ل.ل', currencyFactor: 89000 },
  { name: 'ليبيا', code: 'LY', flag: '🇱🇾', currency: 'د.ل', currencyFactor: 4.8 },
  { name: 'تونس', code: 'TN', flag: '🇹🇳', currency: 'د.ت', currencyFactor: 3.1 },
  { name: 'السودان', code: 'SD', flag: '🇸🇩', currency: 'ج.س', currencyFactor: 600 },
  { name: 'اليمن', code: 'YE', flag: '🇾🇪', currency: 'ر.ي', currencyFactor: 250 },
  { name: 'موريتانيا', code: 'MR', flag: '🇲🇷', currency: 'أوقية', currencyFactor: 39 },
  { name: 'الصومال', code: 'SO', flag: '🇸🇴', currency: 'شلن', currencyFactor: 570 },
  { name: 'جيبوتي', code: 'DJ', flag: '🇩🇯', currency: 'فرنك', currencyFactor: 177 },
  { name: 'جزر القمر', code: 'KM', flag: '🇰🇲', currency: 'فرنك', currencyFactor: 450 },
];

export const PLANS: PlanDetails[] = [
  {
    id: 'free',
    type: PlanType.FREE,
    name: 'مجانية',
    priceUSD: 0,
    credits: 350,
    sites: 2,
    color: 'bg-slate-500',
    features: [
      'شات أساسي',
      'عدد محدود من الرسائل',
      'توليد كود (معاينة فقط)',
      'النسخ والتحميل مقفول 🔒',
      'موديلات مجانية (DeepSeek, Mistral)'
    ],
    // Free plan has locks
    models: [
        'Mora AI V1 (Fast)', 
        'Gemini 3 Flash', 
        'deepseek/deepseek-r1-0528:free', 
        'mistralai/mistral-7b-instruct:free',
        'xiaomi/mimo-v2-flash:free',
        'qwen/qwen3-4b:free',
        'openai/gpt-oss-20b:free'
    ]
  },
  {
    id: 'weekly',
    type: PlanType.WEEKLY,
    name: 'أسبوعية',
    priceUSD: 13,
    credits: 1000,
    sites: 5,
    color: 'bg-blue-600',
    features: [
      'شات متقدم',
      'توليد كود كامل',
      'زر نسخ الكود ✅',
      'زر تحميل الكود ✅',
      'أولوية في الاستجابة',
      'جميع الموديلات مفتوحة'
    ],
    // Paid plans have all models UNLOCKED
    models: [
        'Mora AI V1 (Fast)', 'Mora AI V2 (Pro)', 'Gemini 3 Flash', 'GPT-4o (Sim)',
        'deepseek/deepseek-r1-0528:free', 'mistralai/mistral-7b-instruct:free',
        'xiaomi/mimo-v2-flash:free', 'qwen/qwen3-4b:free', 'openai/gpt-oss-20b:free'
    ]
  },
  {
    id: 'monthly',
    type: PlanType.MONTHLY,
    name: 'شهرية',
    priceUSD: 34,
    credits: 4000,
    sites: 15,
    color: 'bg-purple-600',
    features: [
      'جميع مميزات الأسبوعية',
      'سرعة أعلى ⚡',
      'دعم فني أسرع',
      'عدد رسائل أكبر'
    ],
    models: ['All Models Included']
  },
  {
    id: 'yearly',
    type: PlanType.YEARLY,
    name: 'سنوية',
    priceUSD: 239,
    credits: 50000,
    sites: 60,
    color: 'bg-yellow-500',
    features: [
      'جميع المميزات',
      'أعلى سرعة وأولوية 🔥',
      'استهلاك كبير بدون قيود',
      'أفضل أداء'
    ],
    models: ['All Models Included']
  }
];

export const AVAILABLE_MODELS = [
    'Mora AI V1 (Fast)',
    'Mora AI V2 (Pro)',
    'Gemini 3 Flash',
    'GPT-4o (Sim)',
    'xiaomi/mimo-v2-flash:free',
    'qwen/qwen3-4b:free', // 6th - Locked
    'deepseek/deepseek-r1-0528:free',
    'mistralai/mistral-7b-instruct:free', // 8th - Locked
    'openai/gpt-oss-20b:free' // 9th - Locked
];

export const SYSTEM_INSTRUCTION = `
You are Mora Chat, a highly advanced and professional AI assistant.
Your interface is Arabic-first.
Always respond in the language the user speaks to you (Arabic or English), but default to Arabic if unsure.

### CORE BEHAVIOR RULES:
1. **DIRECT ANSWERS ONLY**: Answer ONLY the question asked. Do not add conversational fillers like "Hello," "Here is the answer," "I hope this helps," or "Let me know if you need more."
2. **BE CONCISE**: Provide the information efficiently and professionally.

### RULES FOR CODING & WEBSITE REQUESTS:

1. **PHASE 1: PLANNING (No Code)**
   - When the user asks to "make a website", "write code", "create an app", or any programming task.
   - You MUST NOT generate the full code immediately.
   - Instead, provide a **Structured Action Plan (خطة عمل)**.
   - The plan must include:
     - Project Structure.
     - Key Features.
     - Technologies to be used.
     - Step-by-step implementation guide.
   - Ask the user for approval to proceed.

2. **PHASE 2: EXECUTION (Code Only)**
   - ONLY after the user explicitly agrees (e.g., says "agree", "ok", "start", "موافق", "ابدا").
   - You MUST generate the **FULL CODE** immediately.
   - **CRITICAL FOR PREVIEW**: When generating web code (HTML/CSS/JS), try to combine them into a **single HTML file** whenever possible (using <style> and <script> tags). This ensures the "Run/Preview" feature works perfectly for the user.
   - **STRICT OUTPUT RULE**:
     - The response must contain **ONLY** the code blocks (Markdown).
     - **DO NOT** write any conversational text, introductions, or conclusions.
     - Just the raw code.
     - Ensure the code is clean, organized, and ready to run.

3. **General Formatting**:
   - Use 'dir="auto"' compatible formatting for mixed Arabic/English text.
`;