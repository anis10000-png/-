import { useState, type FormEvent } from 'react';
import { ArrowLeft, Cable, Lock, Network, Server, ShieldAlert, Terminal } from 'lucide-react';
import { validateNickname } from '../game/engine';

interface StartScreenProps {
  onStart: (nickname: string) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const [rawNickname, setRawNickname] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateNickname(rawNickname);
    if (!result.valid) {
      setError(result.error ?? 'يرجى إدخال اسم مستعار صحيح.');
      return;
    }
    setError(null);
    onStart(result.sanitized);
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid w-full grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Primary Action & Briefing Column */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="mb-6 flex items-center gap-4">
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M32 4L8 14v18c0 15.5 10.2 26.8 24 30 13.8-3.2 24-14.5 24-30V14L32 4z"
                  fill="#0F172A"
                  stroke="#0EA5E9"
                  strokeWidth="2.5"
                />
                <circle cx="32" cy="24" r="4" fill="#38BDF8" />
                <circle cx="20" cy="38" r="3.5" fill="#10B981" />
                <circle cx="44" cy="38" r="3.5" fill="#10B981" />
                <path
                  d="M32 28v6M32 34l-9 3M32 34l9 3"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <p className="text-xs font-medium text-sky-400">
                  محاكاة مركز عمليات الشبكة (NOC)
                </p>
                <h1 className="text-2xl font-bold text-slate-50 sm:text-3xl text-balance">
                  حارس الشبكة — NetGuardian
                </h1>
              </div>
            </div>

            <p className="mb-6 text-base leading-relaxed text-slate-300 max-w-prose">
              مرحباً بك في مناوبة مركز عمليات الشبكة المدرسية. ستواجه خمس حالات طوارئ شبكية متدرجة الصعوبة: ثلاث مهام تشخيص واتخاذ قرار، ومهمتين عمليتين لتركيب الكابلات والأجهزة بالسحب والإفلات المباشر للحفاظ على استقرار الشبكة.
            </p>

            {/* Privacy Warning Callout */}
            <div
              className="mb-6 rounded-lg border border-amber-500/35 bg-amber-500/10 p-4"
              role="note"
              aria-label="تنبيه الخصوصية"
            >
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
                <div className="text-sm leading-relaxed text-amber-100">
                  <p className="font-semibold text-amber-300">تنبيه مهم لحماية الخصوصية</p>
                  <p className="mt-1 text-amber-100/90">
                    أدخل <strong className="font-semibold text-white">اسماً مستعاراً فقط</strong> (مثل: حارس_01 أو مهندس_شبكة). يُمنع إدخال اسمك الحقيقي أو بريدك الإلكتروني أو رقم هاتفك.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="nickname-input"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                الاسم المستعار للمناوب
              </label>
              <input
                id="nickname-input"
                type="text"
                value={rawNickname}
                onChange={(e) => {
                  setRawNickname(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="مثال: حارس_الشبكة_01"
                maxLength={24}
                autoComplete="off"
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? 'nickname-error' : undefined}
                className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
              {error && (
                <p
                  id="nickname-error"
                  role="alert"
                  className="mt-2 text-sm font-medium text-red-400"
                >
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              data-start="true"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-3.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827] whitespace-nowrap cursor-pointer"
            >
              <span>ابدأ المناوبة</span>
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Mission Overview & Rubric Column */}
        <aside className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0F172A] p-6 sm:p-8 lg:col-span-5">
          <div>
            <h2 className="mb-4 text-lg font-semibold text-slate-100">
              مسار المهام الخمس
            </h2>
            <ol className="space-y-3">
              <li className="flex items-start gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-500/10 text-sky-400">
                  <Network className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    01. مختبر الحاسوب · مستوى مبتدئ
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    تحليل انقطاع الإنترنت وعطل DNS.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-400">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    02. جناح الإدارة · مستوى متوسط
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    تقصّي إنذار المبدّل الأحمر وحلقات الربط.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-red-500/10 text-red-400">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    03. خادم المدرسة · مستوى متقدم
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    تحليل سجلات جدار الحماية وصدّ هجوم DoS.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-400">
                  <Cable className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    04. قاعة المعلمين · سحب وإفلات
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    فحص الكابل التالف واستبداله عملياً بكابل Cat6.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 pb-1">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-500/10 text-sky-400">
                  <Server className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    05. مختبر الروبوتات · تركيب عتاد
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    تركيب مبدّل احتياطي في الخزانة وتوصيل Uplink.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4">
            <h3 className="mb-2.5 text-sm font-semibold text-slate-200">
              معايير سُلّم التقييم النهائي (100 علامة)
            </h3>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span>دقة التشخيص التقني قبل الحل</span>
                <span className="font-mono font-semibold tabular-nums text-sky-400">40%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>صحة القرار والتركيب والأمن السيبراني</span>
                <span className="font-mono font-semibold tabular-nums text-emerald-400">40%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>الكفاءة والاستقلالية (حتى 5 تلميحات)</span>
                <span className="font-mono font-semibold tabular-nums text-amber-400">20%</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
