import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceScenario,
  appendMentorHint,
  calculateRubricReport,
  createInitialGameState,
  runDiagnosticTool,
  startShift,
  submitDecision,
  submitHardwareDrop,
  validateNickname,
} from './engine';

test('nickname validation enforces privacy rules and length', () => {
  assert.equal(validateNickname('').valid, false);
  assert.equal(validateNickname('أ').valid, false);
  assert.equal(validateNickname('student@school.edu').valid, false);
  assert.equal(validateNickname('0501234567').valid, false);
  assert.equal(validateNickname('حارس_الشبكة').valid, true);
  assert.equal(validateNickname('  حارس_01  ').sanitized, 'حارس_01');
});

test('wrong decision decreases stability by 15% and correct decision resolves scenario', () => {
  let state = startShift(createInitialGameState(), 'حارس_01');
  assert.equal(state.stability, 100);
  assert.equal(state.screen, 'playing');

  state = submitDecision(state, 'replace-cable');
  assert.equal(state.stability, 85);
  assert.equal(state.scenarioProgress[1].resolved, false);
  assert.equal(state.scenarioProgress[1].wrongAttempts, 1);

  state = runDiagnosticTool(state, 'check-dns');
  state = submitDecision(state, 'fix-dns');
  assert.equal(state.scenarioProgress[1].resolved, true);
  assert.ok(state.score > 0);
});

test('hints are capped at 5 and errors do not consume hint budget', () => {
  let state = startShift(createInitialGameState(), 'حارس_01');
  assert.equal(state.maxHints, 5);
  state = appendMentorHint(state, 'خطأ مؤقت في الاتصال', true);
  assert.equal(state.hintsUsed, 0);

  for (let i = 1; i <= 6; i++) {
    state = appendMentorHint(state, `تلميح ${i}`);
  }

  assert.equal(state.hintsUsed, 5);
  assert.equal(state.mentorMessages.length, 6);
});

test('hardware drag-and-drop scenarios handle wrong drops (-15% stability) and multi-step assembly', () => {
  let state = startShift(createInitialGameState(), 'مهندس_عتاد');
  // Move to Scenario 4 (index 3)
  state = advanceScenario(state);
  state = advanceScenario(state);
  state = advanceScenario(state);
  assert.equal(state.currentScenarioIndex, 3);

  // Wrong cable drop
  state = submitHardwareDrop(state, 'install-cat6-cable', 'rj11-phone-cable');
  assert.equal(state.stability, 85);
  assert.equal(state.scenarioProgress[4].resolved, false);

  // Correct cable drop after running diagnostic
  state = runDiagnosticTool(state, 'cable-test');
  state = submitHardwareDrop(state, 'install-cat6-cable', 'cat6-cable');
  assert.equal(state.scenarioProgress[4].resolved, true);

  // Move to Scenario 5 (2 steps)
  state = advanceScenario(state);
  assert.equal(state.currentScenarioIndex, 4);

  // Trying uplink before mounting switch in Rack Bay U2 -> rejected
  state = submitHardwareDrop(state, 'mount-backup-switch', 'uplink-cat6-cable');
  assert.equal(state.stability, 70);
  assert.equal(state.scenarioProgress[5].resolved, false);

  // Step 1: Mount backup switch
  state = runDiagnosticTool(state, 'check-psu');
  state = submitHardwareDrop(state, 'mount-backup-switch', 'backup-managed-switch');
  assert.equal(state.scenarioProgress[5].resolved, false);
  assert.deepEqual(state.scenarioProgress[5].completedHardwareStepIds, ['mount-backup-switch']);

  // Step 2: Connect Uplink cable
  state = submitHardwareDrop(state, 'connect-uplink-cable', 'uplink-cat6-cable');
  assert.equal(state.scenarioProgress[5].resolved, true);
});

test('rubric calculation gives 100/100 for perfect 5-scenario run and scales down appropriately', () => {
  let perfect = startShift(createInitialGameState(), 'خبير_الشبكة');
  perfect = runDiagnosticTool(perfect, 'check-dns');
  perfect = submitDecision(perfect, 'fix-dns');
  perfect = advanceScenario(perfect);

  perfect = runDiagnosticTool(perfect, 'check-ports');
  perfect = submitDecision(perfect, 'isolate-port4');
  perfect = advanceScenario(perfect);

  perfect = runDiagnosticTool(perfect, 'firewall-logs');
  perfect = submitDecision(perfect, 'block-ip-firewall');
  perfect = advanceScenario(perfect);

  perfect = runDiagnosticTool(perfect, 'cable-test');
  perfect = submitHardwareDrop(perfect, 'install-cat6-cable', 'cat6-cable');
  perfect = advanceScenario(perfect);

  perfect = runDiagnosticTool(perfect, 'check-psu');
  perfect = submitHardwareDrop(perfect, 'mount-backup-switch', 'backup-managed-switch');
  perfect = submitHardwareDrop(perfect, 'connect-uplink-cable', 'uplink-cat6-cable');
  perfect = advanceScenario(perfect);

  assert.equal(perfect.screen, 'results');
  const perfectReport = calculateRubricReport(perfect);
  assert.equal(perfectReport.totalScore, 100);
  assert.equal(perfectReport.overallTier, 'ممتاز');

  // Weaker run: 2 wrong attempts, 3 hints used, missing some primary diagnostics
  let weaker = startShift(createInitialGameState(), 'متدرب_02');
  weaker = submitDecision(weaker, 'replace-cable'); // -15% -> 85%
  weaker = submitDecision(weaker, 'fix-dns');
  weaker = advanceScenario(weaker);

  weaker = submitDecision(weaker, 'isolate-port4');
  weaker = advanceScenario(weaker);

  weaker = runDiagnosticTool(weaker, 'firewall-logs');
  weaker = submitDecision(weaker, 'block-ip-firewall');
  weaker = advanceScenario(weaker);

  weaker = submitHardwareDrop(weaker, 'install-cat6-cable', 'power-cord'); // -15% -> 70%
  weaker = submitHardwareDrop(weaker, 'install-cat6-cable', 'cat6-cable');
  weaker = advanceScenario(weaker);

  weaker = runDiagnosticTool(weaker, 'check-psu');
  weaker = submitHardwareDrop(weaker, 'mount-backup-switch', 'backup-managed-switch');
  weaker = submitHardwareDrop(weaker, 'connect-uplink-cable', 'uplink-cat6-cable');
  weaker = appendMentorHint(weaker, 'تلميح 1');
  weaker = appendMentorHint(weaker, 'تلميح 2');
  weaker = appendMentorHint(weaker, 'تلميح 3');
  weaker = advanceScenario(weaker);

  const weakerReport = calculateRubricReport(weaker);
  assert.ok(weakerReport.totalScore < 85);
  assert.equal(weakerReport.stabilityRemaining, 70);
  assert.equal(weakerReport.hintsUsed, 3);
});
