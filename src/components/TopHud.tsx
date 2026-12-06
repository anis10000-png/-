import { Activity, Award, Layers, Shield, UserCheck } from 'lucide-react';
import type { GameScreen } from '../game/types';

interface TopHudProps {
  screen: GameScreen;
  nickname: string;
  stability: number;
  score: number;
  scenarioIndex: number;
  totalScenarios: number;
}

export function TopHud({
  screen,
  nickname,
  stability,
  score,
  scenarioIndex,
  totalScenarios,
}: TopHudProps) {
  const stabilityMeta =
    stability >= 75
      ? { label: 'مستقر', textClass: 'text-emerald-400', barClass: 'bg-emerald-500' }
      : stability >= 45
        ? { label: 'حذر', textClass: 'text-amber-400', barClass: 'bg-amber-500' }
        : { label: 'حرج', textClass: 'text-red-400', barClass: 'bg-red-500' };

  return (
    <header className="no-print border-b border-slate-800/90 bg-[#0F172A] px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap">
            حارس الشبكة
          </span>
        </div>

        {/* Zone 2 & 3: Live NOC Shift Telemetry (Only during playing/results) */}
        {screen !== 'title' ? (
          <div
            className="flex flex-1 flex-wrap items-center justify-end gap-4 sm:gap-6"
            aria-label="شريط حالة المناوبة"
          >
            {/* Nickname */}
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <UserCheck className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="text-slate-400">المناوب:</span>
              <span className="font-semibold text-slate-100 max-w-[140px] truncate" data-testid="hud-nickname">
                {nickname}
              </span>
            </div>

            {/* Scenario Counter */}
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Layers className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="text-slate-400">السيناريو:</span>
              <span
                className="font-mono font-semibold tabular-nums text-slate-100 inline-block"
                data-testid="hud-scenario"
              >
                {screen === 'results' ? `${totalScenarios} من ${totalScenarios}` : `${scenarioIndex + 1} من ${totalScenarios}`}
              </span>
            </div>

            {/* Network Stability Meter */}
            <div className="flex items-center gap-2.5 text-sm">
              <Activity className={`h-4 w-4 shrink-0 ${stabilityMeta.textClass}`} aria-hidden="true" />
              <span className="text-slate-400 whitespace-nowrap">استقرار الشبكة:</span>
              <div className="flex items-center gap-2">
                <div
                  className="h-2 w-20 overflow-hidden rounded-full bg-slate-800 sm:w-24"
                  role="progressbar"
                  aria-valuenow={stability}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="استقرار الشبكة"
                >
                  <div
                    className={`h-full transition-transform duration-200 origin-right ${stabilityMeta.barClass}`}
                    style={{ width: `${stability}%` }}
                  />
                </div>
                <span
                  className={`font-mono font-semibold tabular-nums whitespace-nowrap ${stabilityMeta.textClass}`}
                  data-testid="hud-stability"
                >
                  {stability}% · {stabilityMeta.label}
                </span>
              </div>
            </div>

            {/* Points */}
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Award className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="text-slate-400">النقاط:</span>
              <span className="font-mono font-semibold tabular-nums text-slate-100" data-testid="hud-score">
                {score}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-xs text-slate-400 whitespace-nowrap">
            <span>مركز عمليات الشبكة التعليمي</span>
            <span aria-hidden="true">·</span>
            <span>نموذج OSI والأمن السيبراني</span>
          </div>
        )}
      </div>
    </header>
  );
}
