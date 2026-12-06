import { Award, CheckCircle2, Printer, RotateCcw, Sparkles, AlertTriangle } from 'lucide-react';
import { SCENARIOS } from '../game/scenarios';
import type { GameState, RubricReport, RubricTier } from '../game/types';

interface ResultsScreenProps {
  state: GameState;
  report: RubricReport;
  onRestart: () => void;
}

function tierBadgeStyle(tier: RubricTier): string {
  if (tier === 'ممتاز') return 'text-emerald-400';
  if (tier === 'جيد') return 'text-sky-400';
  return 'text-amber-400';
}

export function ResultsScreen({ state, report, onRestart }: ResultsScreenProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      <div className="print-surface rounded-xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        {/* Report Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-sky-400">
              التقرير النهائي لأداء المناوبة — حارس الشبكة
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-50 sm:text-3xl">
              نتائج التقييم: {state.nickname}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              تم إتمام السيناريوهات الخمسة عبر نموذج OSI والتركيب العتادي والأمن السيبراني.
            </p>
          </div>

          <div className="flex flex-col items-start rounded-lg border border-slate-800 bg-[#0B1120] px-5 py-4 sm:items-end">
            <span className="text-xs text-slate-400">العلامة النهائية</span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                className="font-mono text-3xl font-bold tabular-nums text-slate-50"
                data-testid="final-score"
              >
                {report.totalScore}
              </span>
              <span className="text-sm text-slate-400">من 100</span>
            </div>
            <span
              className={`mt-1 text-sm font-semibold ${tierBadgeStyle(report.overallTier)}`}
              data-testid="final-tier"
            >
              التقدير العام: {report.overallTier}
            </span>
          </div>
        </div>

        {/* Key Metrics Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
            <span className="text-xs text-slate-400">استقرار الشبكة المتبقي</span>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-100">
              {report.stabilityRemaining}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
            <span className="text-xs text-slate-400">التلميحات المستخدمة</span>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-100">
              {report.hintsUsed} من {state.maxHints}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
            <span className="text-xs text-slate-400">القرارات والتركيبات الخاطئة</span>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-100">
              {report.totalWrongAttempts}
            </p>
          </div>
        </div>

        {/* Rubric Breakdown Table */}
        <section className="mt-8" aria-labelledby="rubric-heading">
          <h2 id="rubric-heading" className="mb-4 text-lg font-semibold text-slate-100">
            جدول سُلّم التقييم (Rubric)
          </h2>

          {/* Mobile Card View (< sm) */}
          <div className="space-y-3 sm:hidden">
            {report.criteria.map((item) => (
              <div
                key={item.key}
                className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-100 text-sm">{item.title}</span>
                  <span className={`text-xs font-semibold whitespace-nowrap ${tierBadgeStyle(item.tier)}`}>
                    {item.tier}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>الوزن: <span className="font-mono tabular-nums">{item.weightPercent}%</span></span>
                  <span className="font-mono font-semibold tabular-nums text-slate-100">
                    {item.earnedPoints} من {item.maxPoints}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">{item.summary}</p>
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= sm) */}
          <div className="hidden sm:block overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full border-collapse text-right text-sm">
              <thead className="bg-[#0F172A] text-xs font-semibold text-slate-300">
                <tr>
                  <th className="border-b border-slate-800 px-4 py-3">المعيار التربوي</th>
                  <th className="border-b border-slate-800 px-4 py-3">الوزن</th>
                  <th className="border-b border-slate-800 px-4 py-3">الدرجة المستحقة</th>
                  <th className="border-b border-slate-800 px-4 py-3">المستوى</th>
                  <th className="border-b border-slate-800 px-4 py-3">ملاحظات الأداء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-[#0B1120]">
                {report.criteria.map((item) => (
                  <tr key={item.key}>
                    <td className="px-4 py-3.5 font-semibold text-slate-100">
                      {item.title}
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {item.weightPercent}%
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-slate-100 whitespace-nowrap">
                      {item.earnedPoints} من {item.maxPoints}
                    </td>
                    <td className={`px-4 py-3.5 font-semibold whitespace-nowrap ${tierBadgeStyle(item.tier)}`}>
                      {item.tier}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-300">
                      {item.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pedagogical Recommendation */}
        <section className="mt-6 rounded-lg border border-sky-500/30 bg-sky-500/10 p-5">
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-sky-300">
                التوصية التربوية المخصصة
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                {report.recommendation}
              </p>
            </div>
          </div>
        </section>

        {/* Scenario Checklist Summary */}
        <section className="mt-6">
          <h2 className="mb-3 text-base font-semibold text-slate-100">
            ملخص السيناريوهات الخمسة
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SCENARIOS.map((s) => {
              const prog = state.scenarioProgress[s.id];
              const usedPrimary = prog.diagnosticsBeforeSolve.includes(s.primaryDiagnosticId);
              return (
                <div
                  key={s.id}
                  className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                      <span className="font-mono text-sky-400">#{s.id}</span>
                      <span dir="ltr">{s.deviceName}</span>
                    </div>
                    {prog.wrongAttempts === 0 ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-2 text-slate-400">
                    الفحص الأساسي قبل الحل:{' '}
                    <span className={usedPrimary ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                      {usedPrimary ? 'تم بنجاح' : 'غير مكتمل'}
                    </span>
                  </p>
                  <p className="mt-1 text-slate-400">
                    أخطاء القرار:{' '}
                    <span className="font-mono tabular-nums text-slate-200">
                      {prog.wrongAttempts}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Actions */}
        <div className="no-print mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-6">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1120] px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors duration-150 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>طباعة التقرير</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            data-testid="restart-btn"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-500 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      </div>
    </main>
  );
}
