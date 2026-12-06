import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Terminal as TerminalIcon,
  Wrench,
} from 'lucide-react';
import type {
  DiagnosticToolId,
  MentorMessage,
  ScenarioDefinition,
  ScenarioProgress,
  TerminalLine,
} from '../game/types';
import { HardwareWorkbench } from './HardwareWorkbench';
import { MentorSidebar } from './MentorSidebar';
import { NetworkTopology } from './NetworkTopology';

interface SimulationWorkspaceProps {
  scenario: ScenarioDefinition;
  scenarioIndex: number;
  totalScenarios: number;
  progress: ScenarioProgress;
  terminalLines: TerminalLine[];
  hintsUsed: number;
  maxHints: number;
  mentorLoading: boolean;
  mentorMessages: MentorMessage[];
  onRunDiagnostic: (toolId: DiagnosticToolId) => void;
  onSelectDecision: (optionId: string) => void;
  onDropHardware: (targetStepId: string, itemId: string) => void;
  onAdvance: () => void;
  onRequestHint: () => void;
}

export function SimulationWorkspace({
  scenario,
  scenarioIndex,
  totalScenarios,
  progress,
  terminalLines,
  hintsUsed,
  maxHints,
  mentorLoading,
  mentorMessages,
  onRunDiagnostic,
  onSelectDecision,
  onDropHardware,
  onAdvance,
  onRequestHint,
}: SimulationWorkspaceProps) {
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [terminalLines.length]);

  const isLastScenario = scenarioIndex >= totalScenarios - 1;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Diagnostic & Decision / Hardware Stage */}
        <section className="space-y-5 lg:col-span-8">
          {/* Scenario Header Card */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-sky-400">
                السيناريو {scenarioIndex + 1} من {totalScenarios}
              </span>
              <span aria-hidden="true">·</span>
              <span>{scenario.levelLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{scenario.osiFocus}</span>
            </div>

            <h1 className="text-xl font-bold text-slate-50 sm:text-2xl text-balance">
              {scenario.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {scenario.summary}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              الجهاز المستهدف:{' '}
              <span className="font-mono font-semibold text-slate-200">
                {scenario.deviceName}
              </span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              الأعراض: <span className="text-amber-300">{scenario.symptom}</span>
            </p>
          </div>

          {/* Live Topology Visualizer (Scenarios 1-3) */}
          {scenario.interactionMode === 'decision' && (
            <NetworkTopology
              scenarioId={scenario.id}
              diagnosticsRun={progress.diagnosticsRun}
              resolved={progress.resolved}
            />
          )}

          {/* Diagnostic Tools Toolbar */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-100">
                أدوات الفحص والتشخيص
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {scenario.tools.map((tool) => {
                const isExecuted = progress.diagnosticsRun.includes(tool.id);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onRunDiagnostic(tool.id)}
                    data-testid={`tool-${tool.id}`}
                    className={`flex flex-col items-start justify-between rounded-lg border p-3.5 text-right transition-colors duration-150 cursor-pointer ${
                      isExecuted
                        ? 'border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10'
                        : 'border-slate-700 bg-[#0B1120] hover:border-sky-500/50 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        {tool.label}
                      </span>
                      {isExecuted && (
                        <Check
                          className="h-4 w-4 shrink-0 text-emerald-400"
                          aria-label="تم التنفيذ"
                        />
                      )}
                    </div>
                    <span className="mt-1.5 text-xs leading-snug text-slate-400">
                      {tool.shortDesc}
                    </span>
                    <span
                      dir="ltr"
                      className="mt-2 font-mono text-[11px] text-sky-400 truncate max-w-full"
                    >
                      $ {tool.command}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Simulated Terminal */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#060A13]">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <TerminalIcon className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>محطة الأوامر التشخيصية (Terminal)</span>
              </div>
              <span dir="ltr" className="font-mono text-xs text-slate-400">
                root@{scenario.deviceName}
              </span>
            </div>

            <div
              dir="ltr"
              data-testid="simulated-terminal"
              className="max-h-60 overflow-y-auto p-4 font-mono text-xs leading-6 sm:text-[13px]"
            >
              {terminalLines.map((line) => {
                const colorClass =
                  line.type === 'command'
                    ? 'text-sky-300 font-semibold mt-2 first:mt-0'
                    : line.type === 'error'
                      ? 'text-red-400'
                      : line.type === 'warning'
                        ? 'text-amber-300'
                        : line.type === 'success'
                          ? 'text-emerald-400 font-medium'
                          : 'text-slate-300';
                return (
                  <div key={line.id} className={`whitespace-pre-wrap break-words ${colorClass}`}>
                    {line.text}
                  </div>
                );
              })}
              <div ref={terminalEndRef} />
            </div>
          </div>

          {/* Interactive Resolution Area: Decision Options OR Hardware Drag-and-Drop Workbench */}
          {scenario.interactionMode === 'hardware-drag' ? (
            <div className="space-y-4">
              <HardwareWorkbench
                scenario={scenario}
                progress={progress}
                onDropHardware={onDropHardware}
              />

              {progress.lastFeedback && (
                <div
                  role="status"
                  data-testid="decision-feedback"
                  className={`rounded-lg border p-4 ${
                    progress.lastFeedback.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                      : 'border-red-500/40 bg-red-500/10 text-red-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {progress.lastFeedback.isCorrect ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1 space-y-2 text-sm leading-relaxed">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">
                          {progress.lastFeedback.isCorrect
                            ? progress.resolved
                              ? 'تركيب ناجح — تم حل العطل!'
                              : 'تمت الخطوة بنجاح — أكمل الخطوة التالية!'
                            : 'تركيب غير صحيح — انخفض استقرار الشبكة بنسبة 15%'}
                        </span>
                        <span className="text-xs font-medium opacity-90">
                          {progress.lastFeedback.osiLayer}
                        </span>
                      </div>
                      <p>{progress.lastFeedback.message}</p>

                      {progress.resolved && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={onAdvance}
                            data-testid="next-scenario-btn"
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-500 cursor-pointer whitespace-nowrap"
                          >
                            <span>
                              {isLastScenario
                                ? 'عرض التقرير النهائي وسُلّم التقييم'
                                : 'الانتقال للسيناريو التالي'}
                            </span>
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
              <h2 className="mb-3 text-base font-semibold text-slate-100">
                اتخاذ القرار الهندسي
              </h2>

              <div className="space-y-2.5">
                {scenario.options.map((option, idx) => {
                  const isSelected = progress.selectedOptionId === option.id;
                  const showCorrect = progress.resolved && option.isCorrect;
                  const showWrong = isSelected && !option.isCorrect;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={progress.resolved}
                      onClick={() => onSelectDecision(option.id)}
                      data-testid={`option-${option.id}`}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-right text-sm transition-colors duration-150 cursor-pointer disabled:cursor-default ${
                        showCorrect
                          ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100'
                          : showWrong
                            ? 'border-red-500/60 bg-red-500/10 text-red-100'
                            : 'border-slate-700 bg-[#0B1120] text-slate-100 hover:border-sky-500/50 hover:bg-slate-900 disabled:opacity-60'
                      }`}
                    >
                      <span className="font-medium leading-relaxed">
                        <span className="ml-2 font-mono text-xs text-sky-400">
                          {idx + 1}.
                        </span>
                        {option.label}
                      </span>
                      {showCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                      )}
                      {showWrong && (
                        <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Pedagogical Feedback */}
              {progress.lastFeedback && (
                <div
                  role="status"
                  data-testid="decision-feedback"
                  className={`mt-4 rounded-lg border p-4 ${
                    progress.lastFeedback.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                      : 'border-red-500/40 bg-red-500/10 text-red-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {progress.lastFeedback.isCorrect ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1 space-y-2 text-sm leading-relaxed">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">
                          {progress.lastFeedback.isCorrect
                            ? 'قرار صحيح — تم حل العطل!'
                            : 'قرار غير صحيح — انخفض استقرار الشبكة بنسبة 15%'}
                        </span>
                        <span className="text-xs font-medium opacity-90">
                          {progress.lastFeedback.osiLayer}
                        </span>
                      </div>
                      <p>{progress.lastFeedback.message}</p>

                      {progress.resolved && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={onAdvance}
                            data-testid="next-scenario-btn"
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-500 cursor-pointer whitespace-nowrap"
                          >
                            <span>
                              {isLastScenario
                                ? 'عرض التقرير النهائي وسُلّم التقييم'
                                : 'الانتقال للسيناريو التالي'}
                            </span>
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* AI Mentor Sidebar */}
        <MentorSidebar
          scenarioId={scenario.id}
          hintsUsed={hintsUsed}
          maxHints={maxHints}
          isResolved={progress.resolved}
          isLoading={mentorLoading}
          messages={mentorMessages}
          onRequestHint={onRequestHint}
        />
      </div>
    </main>
  );
}
