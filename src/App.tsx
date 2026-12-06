import { useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { ResultsScreen } from './components/ResultsScreen';
import { SimulationWorkspace } from './components/SimulationWorkspace';
import { StartScreen } from './components/StartScreen';
import { TopHud } from './components/TopHud';
import {
  advanceScenario,
  appendMentorHint,
  calculateRubricReport,
  createInitialGameState,
  getCurrentScenario,
  runDiagnosticTool,
  startShift,
  submitDecision,
  submitHardwareDrop,
} from './game/engine';
import { SCENARIOS } from './game/scenarios';
import type { DiagnosticToolId, GameState } from './game/types';

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(shouldAutostart())
  );
  const [mentorLoading, setMentorLoading] = useState(false);

  useEffect(() => {
    document.body.dataset.state = gameState.screen;
  }, [gameState.screen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [gameState.screen, gameState.currentScenarioIndex]);

  const currentScenario = getCurrentScenario(gameState);
  const currentProgress = gameState.scenarioProgress[currentScenario.id];
  const currentTerminalLines = gameState.terminalHistory[currentScenario.id] ?? [];

  const rubricReport = useMemo(() => {
    if (gameState.screen !== 'results') return null;
    return calculateRubricReport(gameState);
  }, [gameState]);

  const handleStart = (nickname: string) => {
    setGameState((prev) => startShift(prev, nickname));
  };

  const handleRunDiagnostic = (toolId: DiagnosticToolId) => {
    setGameState((prev) => runDiagnosticTool(prev, toolId));
  };

  const handleSelectDecision = (optionId: string) => {
    setGameState((prev) => submitDecision(prev, optionId));
  };

  const handleDropHardware = (targetStepId: string, itemId: string) => {
    setGameState((prev) => submitHardwareDrop(prev, targetStepId, itemId));
  };

  const handleAdvance = () => {
    setGameState((prev) => advanceScenario(prev));
  };

  const handleRestart = () => {
    setMentorLoading(false);
    setGameState(createInitialGameState(false));
  };

  const handleRequestHint = async () => {
    if (
      mentorLoading ||
      gameState.hintsUsed >= gameState.maxHints ||
      currentProgress.resolved
    ) {
      return;
    }

    setMentorLoading(true);
    try {
      const runToolLabels = currentProgress.diagnosticsRun
        .map((id) => currentScenario.tools.find((t) => t.id === id)?.label ?? id);

      const response = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId: currentScenario.id,
          scenarioTitle: currentScenario.title,
          deviceName: currentScenario.deviceName,
          symptom: currentScenario.symptom,
          osiFocus: currentScenario.osiFocus,
          diagnosticsRun: runToolLabels,
          availableTools: currentScenario.tools.map((t) => t.label),
          wrongAttempts: currentProgress.wrongAttempts,
          hintNumber: gameState.hintsUsed + 1,
        }),
      });

      const data = (await response.json()) as { hint?: string; error?: string };

      if (!response.ok || !data.hint) {
        setGameState((prev) =>
          appendMentorHint(
            prev,
            data.error ?? 'تعذّر الحصول على تلميح في هذه اللحظة. حاول مرة أخرى.',
            true
          )
        );
        return;
      }

      setGameState((prev) => appendMentorHint(prev, data.hint!, false));
    } catch {
      setGameState((prev) =>
        appendMentorHint(
          prev,
          'تعذّر الاتصال بخادم المساعد الذكي. تحقق من الشبكة وحاول مجدداً.',
          true
        )
      );
    } finally {
      setMentorLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1120] text-slate-100">
      <TopHud
        screen={gameState.screen}
        nickname={gameState.nickname}
        stability={gameState.stability}
        score={gameState.score}
        scenarioIndex={gameState.currentScenarioIndex}
        totalScenarios={SCENARIOS.length}
      />

      {gameState.screen === 'title' && <StartScreen onStart={handleStart} />}

      {gameState.screen === 'playing' && (
        <SimulationWorkspace
          scenario={currentScenario}
          scenarioIndex={gameState.currentScenarioIndex}
          totalScenarios={SCENARIOS.length}
          progress={currentProgress}
          terminalLines={currentTerminalLines}
          hintsUsed={gameState.hintsUsed}
          maxHints={gameState.maxHints}
          mentorLoading={mentorLoading}
          mentorMessages={gameState.mentorMessages}
          onRunDiagnostic={handleRunDiagnostic}
          onSelectDecision={handleSelectDecision}
          onDropHardware={handleDropHardware}
          onAdvance={handleAdvance}
          onRequestHint={handleRequestHint}
        />
      )}

      {gameState.screen === 'results' && rubricReport && (
        <ResultsScreen
          state={gameState}
          report={rubricReport}
          onRestart={handleRestart}
        />
      )}

      <Footer />
    </div>
  );
}
