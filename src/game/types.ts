export type GameScreen = 'title' | 'playing' | 'results';

export type ScenarioInteractionMode = 'decision' | 'hardware-drag';

export type DiagnosticToolId =
  | 'ping-gateway'
  | 'ipconfig'
  | 'check-dns'
  | 'check-ports'
  | 'ping-admin'
  | 'reboot-router'
  | 'firewall-logs'
  | 'check-blocklist'
  | 'check-server-load'
  | 'cable-test'
  | 'ping-staff'
  | 'switch-port-log'
  | 'check-psu'
  | 'ping-robotics'
  | 'check-uplink-route';

export interface TerminalLine {
  id: string;
  type: 'command' | 'output' | 'warning' | 'success' | 'error';
  text: string;
}

export interface DiagnosticTool {
  id: DiagnosticToolId;
  label: string;
  command: string;
  shortDesc: string;
  outputLines: Omit<TerminalLine, 'id'>[];
}

export interface DecisionOption {
  id: string;
  label: string;
  isCorrect: boolean;
  osiLayer: string;
  feedback: string;
}

export interface DraggableHardwareItem {
  id: string;
  label: string;
  kind: 'cable' | 'switch' | 'accessory';
  spec: string;
  wrongDropOsiLayer: string;
  wrongDropFeedback: string;
}

export interface HardwareDropStep {
  id: string;
  title: string;
  targetSlotLabel: string;
  targetHint: string;
  expectedItemId: string;
  successOsiLayer: string;
  successFeedback: string;
}

export interface ScenarioDefinition {
  id: number;
  title: string;
  levelLabel: string;
  osiFocus: string;
  deviceName: string;
  summary: string;
  symptom: string;
  primaryDiagnosticId: DiagnosticToolId;
  interactionMode: ScenarioInteractionMode;
  tools: DiagnosticTool[];
  options: DecisionOption[];
  hardwareSteps?: HardwareDropStep[];
  draggableItems?: DraggableHardwareItem[];
  resolutionMessage: string;
}

export interface ScenarioProgress {
  diagnosticsRun: DiagnosticToolId[];
  diagnosticsBeforeSolve: DiagnosticToolId[];
  wrongAttempts: number;
  resolved: boolean;
  selectedOptionId: string | null;
  completedHardwareStepIds: string[];
  lastFeedback: {
    optionId: string;
    isCorrect: boolean;
    osiLayer: string;
    message: string;
  } | null;
}

export interface MentorMessage {
  id: string;
  scenarioId: number;
  hintNumber: number;
  text: string;
  isError?: boolean;
}

export interface GameState {
  screen: GameScreen;
  nickname: string;
  currentScenarioIndex: number;
  stability: number;
  score: number;
  hintsUsed: number;
  maxHints: number;
  mentorMessages: MentorMessage[];
  terminalHistory: Record<number, TerminalLine[]>;
  scenarioProgress: Record<number, ScenarioProgress>;
}

export type RubricTier = 'ممتاز' | 'جيد' | 'يحتاج إلى تحسين';

export interface RubricCriterionResult {
  key: 'diagnosis' | 'solution' | 'efficiency';
  title: string;
  weightPercent: number;
  earnedPoints: number;
  maxPoints: number;
  tier: RubricTier;
  summary: string;
}

export interface RubricReport {
  totalScore: number;
  overallTier: RubricTier;
  stabilityRemaining: number;
  hintsUsed: number;
  totalWrongAttempts: number;
  criteria: RubricCriterionResult[];
  recommendation: string;
}
