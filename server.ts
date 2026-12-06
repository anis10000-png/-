import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface MentorRequestBody {
  scenarioId?: number;
  scenarioTitle?: string;
  deviceName?: string;
  symptom?: string;
  osiFocus?: string;
  diagnosticsRun?: string[];
  availableTools?: string[];
  wrongAttempts?: number;
  hintNumber?: number;
}

const SCENARIO_PEDAGOGICAL_CONTEXT: Record<number, string> = {
  1: 'السيناريو 1: حاسوب في المختبر يتصل بالشبكة المحلية والبوابة الافتراضية لكنه لا يفتح المواقع. السبب التقني الخفي هو عنوان DNS غير صحيح (192.168.99.254). لا تذكر كلمة "صحح DNS" أو الإجابة مباشرة، بل وجّه الطالب لفحص Ping البوابة أو IPConfig أو nslookup وملاحظة الفرق بين الاتصال بالعناوين الرقمية وترجمة الأسماء في طبقة التطبيقات.',
  2: 'السيناريو 2: انقطاع كامل في جناح الإدارة مع إضاءة مؤشر أحمر على المبدّل SW-ADMIN-01. السبب الخفي هو تعارض حلقة ربط (Switching Loop) أو كابل معطوب في المنفذ 4. لا تذكر "اعزل المنفذ 4" مباشرة، بل وجّه الطالب لفحص حالة المنافذ (show interfaces status) وربط المؤشر الأحمر بطبقات 1 و2 في نموذج OSI.',
  3: 'السيناريو 3: بطء شديد في خادم المدرسة ومحاولات دخول متكررة. السبب الخفي هو هجوم حجب خدمة وتخمين كلمات مرور (DoS/Brute Force) من IP خارجي 185.220.101.47 يتطلب قاعدة حظر في جدار الحماية دون إيقاف الخادم. لا تذكر "احظر IP" مباشرة، بل وجّه الطالب لقراءة سجلات جدار الحماية والتفكير في مبدأ توافر الخدمة (Availability).',
  4: 'السيناريو 4: حاسوب قاعة المعلمين TEACHERS-PC-04 مقطوع عن المبدّل بسبب تلف فيزيائي في الكابل الواصل بالمنفذ Gi0/8. الطالب لديه لوحة سحب وإفلات لتركيب القطعة الصحيحة. لا تذكر "اسحب كابل Cat6" مباشرة، بل وجّه الطالب لفحص الكابل TDR وملاحظة مواصفات الموصل الشبكي المطلوب في الطبقة الفيزيائية (Layer 1).',
  5: 'السيناريو 5: المبدّل في مختبر الروبوتات SW-ROBOTICS-01 تعطل مزود طاقته الداخلي بالكامل، ويحتاج الطالب لتركيب جهاز بديل في فتحة الخزانة U2 ثم توصيل وصلة Uplink نحو الموجّه R1-CORE عبر السحب والإفلات. لا تعطِ اسم القطع مباشرة، بل وجّه الطالب لفحص الطاقة أولاً والتفكير في ترتيب التركيب على طبقتي 1 و2.',
};

const app = express();
app.use(express.json({ limit: '64kb' }));

app.post('/api/mentor', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'مفتاح Gemini API غير مهيأ حالياً على الخادم. يرجى التحقق من إعدادات البيئة.',
    });
    return;
  }

  const body = (req.body ?? {}) as MentorRequestBody;
  const scenarioId = Number(body.scenarioId);
  if (![1, 2, 3, 4, 5].includes(scenarioId)) {
    res.status(400).json({ error: 'رقم السيناريو غير صالح.' });
    return;
  }

  const diagnosticsRun = Array.isArray(body.diagnosticsRun)
    ? body.diagnosticsRun.slice(0, 10).map((item) => String(item))
    : [];
  const availableTools = Array.isArray(body.availableTools)
    ? body.availableTools.slice(0, 10).map((item) => String(item))
    : [];
  const wrongAttempts = Number.isFinite(body.wrongAttempts) ? Number(body.wrongAttempts) : 0;
  const hintNumber = Number.isFinite(body.hintNumber) ? Number(body.hintNumber) : 1;

  const scenarioContext = SCENARIO_PEDAGOGICAL_CONTEXT[scenarioId];

  const systemInstruction = [
    'أنت مساعد تدريس خبير في شبكات الحاسوب والأمن السيبراني داخل منصة محاكاة تعليمية لطلبة التقشوب.',
    'مهمتك تقديم تلميح توجيهي بأسلوب سقراطي باللغة العربية السليمة والمشجّعة.',
    'قواعد صارمة:',
    '1. يُمنع منعاً باتاً إعطاء الحل النهائي أو تسمية الخيار أو القطعة الصحيحة بشكل مباشر.',
    '2. اعتمد على طرح سؤال توجيهي ذكي واحد أو سؤالين قصيرين يساعدان الطالب على التفكير أو استخدام أداة تشخيص لم يجرّبها بعد.',
    '3. اربط تلميحك بلطف بطبقات نموذج OSI ذات الصلة.',
    '4. اجعل الرد موجزاً وواضحاً (3 إلى 4 جمل قصيرة كحد أقصى) دون حشو أو رموز برمجية معقدة.',
  ].join('\n');

  const userPrompt = [
    scenarioContext,
    `معلومات الحالة الحالية للطالب:`,
    `- رقم التلميح الحالي: ${hintNumber} من 5`,
    `- الجهاز المعني: ${String(body.deviceName ?? '')}`,
    `- الأعراض: ${String(body.symptom ?? '')}`,
    `- الأدوات المتاحة: ${availableTools.join('، ') || 'غير محددة'}`,
    `- الأدوات التي استخدمها الطالب حتى الآن: ${diagnosticsRun.length > 0 ? diagnosticsRun.join('، ') : 'لم يستخدم أي أداة تشخيص بعد!'}`,
    `- عدد المحاولات الخاطئة السابقة في هذا السيناريو: ${wrongAttempts}`,
    'قدّم الآن تلميحاً سقراطياً مخصصاً لحالة الطالب الحالية دون كشف الحل.',
  ].join('\n');

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userPrompt,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
      },
    });

    const hintText = response.text?.trim();
    if (!hintText) {
      res.status(502).json({
        error: 'تعذّر توليد تلميح من المساعد الذكي في هذه اللحظة. حاول مرة أخرى.',
      });
      return;
    }

    res.json({ hint: hintText });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('Mentor API error:', message);
    res.status(502).json({
      error: 'حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة مجدداً بعد لحظات.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NetGuardian server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
