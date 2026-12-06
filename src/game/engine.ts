import { SCENARIOS } from './scenarios';
import type {
  DiagnosticToolId,
  GameState,
  MentorMessage,
  RubricCriterionResult,
  RubricReport,
  RubricTier,
  ScenarioDefinition,
  ScenarioProgress,
  TerminalLine,
} from './types';

export const STABILITY_PENALTY = 15;
export const MAX_HINTS = 5;

export interface NicknameValidationResult {
  valid: boolean;
  sanitized: string;
  error?: string;
}

export function validateNickname(raw: string): NicknameValidationResult {
  const sanitized = raw.trim().replace(/\s+/g, ' ');
  if (!sanitized) {
    return {
      valid: false,
      sanitized,
      error: 'يرجى إدخال اسم مستعار للبدء في المناوبة.',
    };
  }
  if (sanitized.length < 2) {
    return {
      valid: false,
      sanitized,
      error: 'يجب أن يتكون الاسم المستعار من حرفين على الأقل.',
    };
  }
  if (sanitized.length > 24) {
    return {
      valid: false,
      sanitized,
      error: 'يجب ألا يتجاوز الاسم المستعار 24 حرفاً.',
    };
  }
  if (sanitized.includes('@')) {
    return {
      valid: false,
      sanitized,
      error: 'حفاظاً على خصوصيتك، يُمنع إدخال بريد إلكتروني. استخدم اسماً مستعاراً فقط.',
    };
  }
  if (/\d{8,}/.test(sanitized.replace(/[\s-]/g, ''))) {
    return {
      valid: false,
      sanitized,
      error: 'حفاظاً على خصوصيتك، يُمنع إدخال أرقام هوية أو هواتف. استخدم اسماً مستعاراً فقط.',
    };
  }
  return { valid: true, sanitized };
}

function createInitialScenarioProgress(): Record<number, ScenarioProgress> {
  const record: Record<number, ScenarioProgress> = {};
  for (const s of SCENARIOS) {
    record[s.id] = {
      diagnosticsRun: [],
      diagnosticsBeforeSolve: [],
      wrongAttempts: 0,
      resolved: false,
      selectedOptionId: null,
      completedHardwareStepIds: [],
      lastFeedback: null,
    };
  }
  return record;
}

function createInitialTerminalHistory(): Record<number, TerminalLine[]> {
  const record: Record<number, TerminalLine[]> = {};
  for (const s of SCENARIOS) {
    record[s.id] = [
      {
        id: `init-${s.id}-1`,
        type: 'output',
        text: `NetGuardian NOC Console :: Target [${s.deviceName}] attached.`,
      },
      {
        id: `init-${s.id}-2`,
        type: 'warning',
        text: `Alert: Select a diagnostic tool to inspect live telemetry before applying a fix.`,
      },
    ];
  }
  return record;
}

export function createInitialGameState(autostart = false): GameState {
  return {
    screen: autostart ? 'playing' : 'title',
    nickname: autostart ? 'متدرب_الشبكة' : '',
    currentScenarioIndex: 0,
    stability: 100,
    score: 0,
    hintsUsed: 0,
    maxHints: MAX_HINTS,
    mentorMessages: [],
    terminalHistory: createInitialTerminalHistory(),
    scenarioProgress: createInitialScenarioProgress(),
  };
}

export function startShift(state: GameState, nickname: string): GameState {
  const fresh = createInitialGameState(false);
  return {
    ...fresh,
    screen: 'playing',
    nickname,
  };
}

export function getCurrentScenario(state: GameState): ScenarioDefinition {
  return SCENARIOS[state.currentScenarioIndex] ?? SCENARIOS[0];
}

export function runDiagnosticTool(state: GameState, toolId: DiagnosticToolId): GameState {
  const scenario = getCurrentScenario(state);
  const tool = scenario.tools.find((t) => t.id === toolId);
  if (!tool) return state;

  const progress = state.scenarioProgress[scenario.id];
  const alreadyRun = progress.diagnosticsRun.includes(toolId);
  const updatedDiagnosticsRun = alreadyRun ? progress.diagnosticsRun : [...progress.diagnosticsRun, toolId];
  const updatedBeforeSolve =
    !progress.resolved && !progress.diagnosticsBeforeSolve.includes(toolId)
      ? [...progress.diagnosticsBeforeSolve, toolId]
      : progress.diagnosticsBeforeSolve;

  const timestamp = state.terminalHistory[scenario.id]?.length ?? 0;
  const newLines: TerminalLine[] = [
    {
      id: `cmd-${scenario.id}-${toolId}-${timestamp}`,
      type: 'command',
      text: `noc@netguardian:~$ ${tool.command}`,
    },
    ...tool.outputLines.map((line, idx) => ({
      id: `out-${scenario.id}-${toolId}-${timestamp}-${idx}`,
      type: line.type,
      text: line.text,
    })),
  ];

  return {
    ...state,
    terminalHistory: {
      ...state.terminalHistory,
      [scenario.id]: [...(state.terminalHistory[scenario.id] ?? []), ...newLines],
    },
    scenarioProgress: {
      ...state.scenarioProgress,
      [scenario.id]: {
        ...progress,
        diagnosticsRun: updatedDiagnosticsRun,
        diagnosticsBeforeSolve: updatedBeforeSolve,
      },
    },
  };
}

export function submitDecision(state: GameState, optionId: string): GameState {
  const scenario = getCurrentScenario(state);
  const progress = state.scenarioProgress[scenario.id];
  if (progress.resolved) return state;

  const option = scenario.options.find((o) => o.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    const firstTryBonus = progress.wrongAttempts === 0 ? 30 : 20;
    const diagnosticBonus = progress.diagnosticsBeforeSolve.includes(scenario.primaryDiagnosticId) ? 10 : 0;
    const earned = firstTryBonus + diagnosticBonus;

    const currentLines = state.terminalHistory[scenario.id] ?? [];
    const resolvedLine: TerminalLine = {
      id: `resolved-${scenario.id}-${currentLines.length}`,
      type: 'success',
      text: `[RESOLVED] ${scenario.deviceName}: Incident resolved — service restored.`,
    };

    return {
      ...state,
      score: state.score + earned,
      terminalHistory: {
        ...state.terminalHistory,
        [scenario.id]: [...currentLines, resolvedLine],
      },
      scenarioProgress: {
        ...state.scenarioProgress,
        [scenario.id]: {
          ...progress,
          resolved: true,
          selectedOptionId: option.id,
          lastFeedback: {
            optionId: option.id,
            isCorrect: true,
            osiLayer: option.osiLayer,
            message: option.feedback,
          },
        },
      },
    };
  }

  const nextStability = Math.max(0, state.stability - STABILITY_PENALTY);
  const currentLines = state.terminalHistory[scenario.id] ?? [];
  const errLine: TerminalLine = {
    id: `err-${scenario.id}-${currentLines.length}`,
    type: 'error',
    text: `[ACTION REJECTED] Stability dropped by ${STABILITY_PENALTY}% -> ${nextStability}%`,
  };

  return {
    ...state,
    stability: nextStability,
    terminalHistory: {
      ...state.terminalHistory,
      [scenario.id]: [...currentLines, errLine],
    },
    scenarioProgress: {
      ...state.scenarioProgress,
      [scenario.id]: {
        ...progress,
        wrongAttempts: progress.wrongAttempts + 1,
        selectedOptionId: option.id,
        lastFeedback: {
          optionId: option.id,
          isCorrect: false,
          osiLayer: option.osiLayer,
          message: option.feedback,
        },
      },
    },
  };
}

export function submitHardwareDrop(
  state: GameState,
  targetStepId: string,
  itemId: string
): GameState {
  const scenario = getCurrentScenario(state);
  const progress = state.scenarioProgress[scenario.id];
  if (
    scenario.interactionMode !== 'hardware-drag' ||
    progress.resolved ||
    !scenario.hardwareSteps ||
    !scenario.draggableItems
  ) {
    return state;
  }

  const activeStep = scenario.hardwareSteps.find(
    (step) => !progress.completedHardwareStepIds.includes(step.id)
  );
  if (!activeStep || activeStep.id !== targetStepId) {
    return state;
  }

  const droppedItem = scenario.draggableItems.find((item) => item.id === itemId);
  if (!droppedItem) {
    return state;
  }

  const currentLines = state.terminalHistory[scenario.id] ?? [];

  if (droppedItem.id === activeStep.expectedItemId) {
    const nextCompletedSteps = [...progress.completedHardwareStepIds, activeStep.id];
    const allCompleted = nextCompletedSteps.length >= scenario.hardwareSteps.length;

    const firstTryBonus = progress.wrongAttempts === 0 ? 30 : 20;
    const diagnosticBonus = progress.diagnosticsBeforeSolve.includes(scenario.primaryDiagnosticId) ? 10 : 0;
    const earned = allCompleted ? firstTryBonus + diagnosticBonus : 15;

    const logLine: TerminalLine = {
      id: `hw-ok-${scenario.id}-${currentLines.length}`,
      type: 'success',
      text: allCompleted
        ? `[RESOLVED] ${scenario.deviceName}: Hardware verified and link operational.`
        : `[HARDWARE MOUNTED] ${droppedItem.id} -> ${activeStep.id} [OK]`,
    };

    return {
      ...state,
      score: state.score + earned,
      terminalHistory: {
        ...state.terminalHistory,
        [scenario.id]: [...currentLines, logLine],
      },
      scenarioProgress: {
        ...state.scenarioProgress,
        [scenario.id]: {
          ...progress,
          resolved: allCompleted,
          completedHardwareStepIds: nextCompletedSteps,
          selectedOptionId: droppedItem.id,
          lastFeedback: {
            optionId: droppedItem.id,
            isCorrect: true,
            osiLayer: activeStep.successOsiLayer,
            message: activeStep.successFeedback,
          },
        },
      },
    };
  }

  // Wrong hardware item dropped
  const nextStability = Math.max(0, state.stability - STABILITY_PENALTY);
  const errLine: TerminalLine = {
    id: `hw-err-${scenario.id}-${currentLines.length}`,
    type: 'error',
    text: `[HARDWARE REJECTED] ${droppedItem.id} incompatible with ${activeStep.id}. Stability -> ${nextStability}%`,
  };

  return {
    ...state,
    stability: nextStability,
    terminalHistory: {
      ...state.terminalHistory,
      [scenario.id]: [...currentLines, errLine],
    },
    scenarioProgress: {
      ...state.scenarioProgress,
      [scenario.id]: {
        ...progress,
        wrongAttempts: progress.wrongAttempts + 1,
        selectedOptionId: droppedItem.id,
        lastFeedback: {
          optionId: droppedItem.id,
          isCorrect: false,
          osiLayer: droppedItem.wrongDropOsiLayer,
          message:
            droppedItem.wrongDropFeedback ||
            'القطعة المختارة لا تطابق متطلبات هذا المنفذ في هذه الخطوة.',
        },
      },
    },
  };
}

export function advanceScenario(state: GameState): GameState {
  const isLast = state.currentScenarioIndex >= SCENARIOS.length - 1;
  if (isLast) {
    return {
      ...state,
      screen: 'results',
    };
  }
  return {
    ...state,
    currentScenarioIndex: state.currentScenarioIndex + 1,
  };
}

export function appendMentorHint(state: GameState, text: string, isError = false): GameState {
  if (isError) {
    const errMsg: MentorMessage = {
      id: `hint-err-${Date.now()}-${state.mentorMessages.length}`,
      scenarioId: getCurrentScenario(state).id,
      hintNumber: state.hintsUsed,
      text,
      isError: true,
    };
    return {
      ...state,
      mentorMessages: [...state.mentorMessages, errMsg],
    };
  }

  if (state.hintsUsed >= state.maxHints) return state;

  const nextHintNumber = state.hintsUsed + 1;
  const msg: MentorMessage = {
    id: `hint-${nextHintNumber}-${Date.now()}`,
    scenarioId: getCurrentScenario(state).id,
    hintNumber: nextHintNumber,
    text,
  };

  return {
    ...state,
    hintsUsed: nextHintNumber,
    mentorMessages: [...state.mentorMessages, msg],
  };
}

function scoreToTier(percentage: number): RubricTier {
  if (percentage >= 85) return 'ممتاز';
  if (percentage >= 65) return 'جيد';
  return 'يحتاج إلى تحسين';
}

export function calculateRubricReport(state: GameState): RubricReport {
  const totalScenarios = SCENARIOS.length;

  // 1. Technical Diagnosis Accuracy (40 points across 5 scenarios => 8 pts each)
  let diagnosisRaw = 0;
  for (const scenario of SCENARIOS) {
    const prog = state.scenarioProgress[scenario.id];
    const perScenarioMax = 40 / totalScenarios;
    if (prog?.diagnosticsBeforeSolve.includes(scenario.primaryDiagnosticId)) {
      diagnosisRaw += perScenarioMax;
    } else if ((prog?.diagnosticsBeforeSolve.length ?? 0) > 0) {
      diagnosisRaw += perScenarioMax * 0.5;
    }
  }
  const diagnosisPoints = Math.min(40, Math.round(diagnosisRaw));

  // 2. Solution Choice, Hardware Assembly & Cybersecurity (40 points)
  let firstTryResolvedCount = 0;
  let totalWrongAttempts = 0;
  for (const scenario of SCENARIOS) {
    const prog = state.scenarioProgress[scenario.id];
    totalWrongAttempts += prog?.wrongAttempts ?? 0;
    if (prog?.resolved && prog.wrongAttempts === 0) {
      firstTryResolvedCount += 1;
    }
  }
  const decisionAccuracyPart = (firstTryResolvedCount / totalScenarios) * 20;
  const stabilityPart = (Math.max(0, Math.min(100, state.stability)) / 100) * 20;
  const solutionPoints = Math.min(40, Math.round(decisionAccuracyPart + stabilityPart));

  // 3. Efficiency & Independence (20 points across 0..5 hints)
  const efficiencyMap: Record<number, number> = {
    0: 20,
    1: 17,
    2: 14,
    3: 11,
    4: 8,
    5: 5,
  };
  const efficiencyPoints = efficiencyMap[state.hintsUsed] ?? 5;

  const totalScore = Math.min(100, diagnosisPoints + solutionPoints + efficiencyPoints);
  const overallTier = scoreToTier(totalScore);

  const criteria: RubricCriterionResult[] = [
    {
      key: 'diagnosis',
      title: 'دقة التشخيص التقني',
      weightPercent: 40,
      earnedPoints: diagnosisPoints,
      maxPoints: 40,
      tier: scoreToTier((diagnosisPoints / 40) * 100),
      summary:
        diagnosisPoints >= 34
          ? 'استخدمت أدوات الفحص الصحيحة في سطر الأوامر قبل اتخاذ القرار أو تركيب العتاد.'
          : diagnosisPoints >= 25
            ? 'قمت بتشغيل بعض الفحوصات، لكن يُنصح بالتحقق من الأداة الأساسية قبل الحل.'
            : 'تسرعت في اختيار الحل أو التركيب دون الاعتماد الكافي على أدوات التشخيص.',
    },
    {
      key: 'solution',
      title: 'اختيار الحل والتركيب والأمن السيبراني',
      weightPercent: 40,
      earnedPoints: solutionPoints,
      maxPoints: 40,
      tier: scoreToTier((solutionPoints / 40) * 100),
      summary:
        solutionPoints >= 34
          ? 'قرارات وتركيبات عتادية دقيقة حافظت على استقرار الشبكة وتوافر الخدمات.'
          : solutionPoints >= 25
            ? 'حلول صحيحة إجمالاً مع بعض الأخطاء التي أثّرت في استقرار الشبكة.'
            : 'تحتاج إلى مراجعة ربط الأعطال والعتاد بطبقات نموذج OSI ومبادئ الأمن السيبراني.',
    },
    {
      key: 'efficiency',
      title: 'الكفاءة والاستقلالية',
      weightPercent: 20,
      earnedPoints: efficiencyPoints,
      maxPoints: 20,
      tier: scoreToTier((efficiencyPoints / 20) * 100),
      summary:
        state.hintsUsed === 0
          ? 'أنجزت المناوبة باستقلالية تامة دون الاستعانة بتلميحات.'
          : `استعنت بـ ${state.hintsUsed} من أصل ${MAX_HINTS} تلميحات توجيهية أثناء التحليل.`,
    },
  ];

  let recommendation = '';
  if (overallTier === 'ممتاز') {
    recommendation =
      'أداء متميز يليق بمهندس عمليات شبكة محترف! أتقنت التشخيص في سطر الأوامر والتركيب العتادي الدقيق عبر طبقات نموذج OSI وتأمين الخادم.';
  } else if (diagnosisPoints < solutionPoints && diagnosisPoints < 30) {
    recommendation =
      'توصية تربوية: قبل اختيار الحل أو سحب الكابلات والأجهزة، احرص على تشغيل أدوات الفحص الأساسية (مثل فحص الكابل TDR ومزود الطاقة وسجلات جدار الحماية) لتبني قرارك على دليل تقني مؤكد.';
  } else if (totalWrongAttempts > 0) {
    recommendation =
      'توصية تربوية: ركّز على مطابقة الكابلات والأجهزة الشبكية مع منافذها الصحيحة (Cat6 للبيانات وSwitch مُدار للخزانة) وربط الأعطال بطبقات نموذج OSI دون تعريض توافر الخدمة للخطر.';
  } else {
    recommendation =
      'أداء جيد جداً! لتعزيز استقلاليتك، جرّب قراءة مخرجات سطر الأوامر ومواصفات العتاد وتحليلها بنفسك قبل طلب التلميحات التوجيهية.';
  }

  return {
    totalScore,
    overallTier,
    stabilityRemaining: state.stability,
    hintsUsed: state.hintsUsed,
    totalWrongAttempts,
    criteria,
    recommendation,
  };
}
