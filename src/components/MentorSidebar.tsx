import { useState } from 'react';
import { Bot, ChevronDown, ChevronUp, HelpCircle, Loader2, AlertCircle } from 'lucide-react';
import type { MentorMessage } from '../game/types';

interface MentorSidebarProps {
  scenarioId: number;
  hintsUsed: number;
  maxHints: number;
  isResolved: boolean;
  isLoading: boolean;
  messages: MentorMessage[];
  onRequestHint: () => void;
}

const OSI_LAYERS = [
  { num: '7', name: 'التطبيقات (Application)', role: 'خدمات الويب وDNS والبريد' },
  { num: '4', name: 'النقل (Transport)', role: 'منافذ TCP/UDP وتدفق الجلسات' },
  { num: '3', name: 'الشبكة (Network)', role: 'عناوين IP والتوجيه عبر البوابة' },
  { num: '2', name: 'ربط البيانات (Data Link)', role: 'المبدّل (Switch) ومنع الحلقات STP' },
  { num: '1', name: 'الفيزيائية (Physical)', role: 'الكابلات والمنافذ والإشارات الكهربائية' },
];

export function MentorSidebar({
  scenarioId,
  hintsUsed,
  maxHints,
  isResolved,
  isLoading,
  messages,
  onRequestHint,
}: MentorSidebarProps) {
  const [showOsiRef, setShowOsiRef] = useState(false);
  const hintsRemaining = Math.max(0, maxHints - hintsUsed);
  const canRequest = hintsRemaining > 0 && !isLoading && !isResolved;

  const scenarioMessages = messages.filter((m) => m.scenarioId === scenarioId);

  return (
    <aside
      className="flex flex-col gap-5 lg:col-span-4"
      aria-label="مساعد التدريس الذكي"
    >
      {/* AI Mentor Panel */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-100">
              مساعد التدريس الذكي
            </h2>
          </div>
          <span
            className="text-xs font-medium text-slate-300"
            data-testid="hints-remaining"
          >
            المتبقي:{' '}
            <span className="font-mono tabular-nums inline-block">
              {hintsRemaining} من {maxHints}
            </span>
          </span>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-400">
          يطرح المساعد أسئلة توجيهية بأسلوب سقراطي تساعدك على الاستنتاج دون كشف الإجابة المباشرة. لديك {maxHints} تلميحات طوال المناوبة.
        </p>

        <button
          type="button"
          onClick={onRequestHint}
          disabled={!canRequest}
          data-testid="request-hint-btn"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-2.5 text-sm font-semibold text-sky-300 transition-colors duration-150 hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>جارٍ تحليل حالتك...</span>
            </>
          ) : (
            <>
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>
                {hintsRemaining === 0
                  ? `تم استهلاك جميع التلميحات (${maxHints} من ${maxHints})`
                  : isResolved
                    ? 'تم حل هذا السيناريو'
                    : 'طلب تلميح توجيهي'}
              </span>
            </>
          )}
        </button>

        {/* Hints Thread */}
        <div className="mt-4 space-y-3" aria-live="polite">
          {scenarioMessages.length === 0 ? (
            <div className="rounded-lg border border-slate-800/80 bg-[#0B1120] p-3.5 text-xs leading-relaxed text-slate-400">
              لم تطلب تلميحاً في هذا السيناريو بعد. شغّل أدوات التشخيص أولاً، وإذا احتجت توجيهاً اضغط على زر التلميح.
            </div>
          ) : (
            scenarioMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-lg border p-3.5 text-sm leading-relaxed ${
                  msg.isError
                    ? 'border-red-500/35 bg-red-500/10 text-red-200'
                    : 'border-slate-700/80 bg-[#0B1120] text-slate-200'
                }`}
              >
                {msg.isError ? (
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                    <span>{msg.text}</span>
                  </div>
                ) : (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-sky-400">
                      تلميح #{msg.hintNumber}
                    </p>
                    <p>{msg.text}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* OSI Quick Reference Disclosure */}
      <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4">
        <button
          type="button"
          onClick={() => setShowOsiRef((v) => !v)}
          aria-expanded={showOsiRef}
          className="flex w-full items-center justify-between text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
        >
          <span>مرجع سريع لطبقات نموذج OSI</span>
          {showOsiRef ? (
            <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {showOsiRef && (
          <ul className="mt-3 space-y-2 border-t border-slate-800 pt-3 text-xs">
            {OSI_LAYERS.map((layer) => (
              <li key={layer.num} className="flex items-start justify-between gap-3">
                <span className="font-semibold text-sky-400 whitespace-nowrap">
                  L{layer.num} · {layer.name}
                </span>
                <span className="text-slate-400 text-left">{layer.role}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
