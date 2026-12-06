import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Cable,
  CheckCircle2,
  GripVertical,
  Lock,
  PlugZap,
  Server,
} from 'lucide-react';
import type {
  DraggableHardwareItem,
  ScenarioDefinition,
  ScenarioProgress,
} from '../game/types';

interface HardwareWorkbenchProps {
  scenario: ScenarioDefinition;
  progress: ScenarioProgress;
  onDropHardware: (targetStepId: string, itemId: string) => void;
}

interface DragSession {
  item: DraggableHardwareItem;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  isDragging: boolean;
}

function getHardwareIcon(kind: DraggableHardwareItem['kind']) {
  if (kind === 'cable') return Cable;
  if (kind === 'switch') return Server;
  return PlugZap;
}

function findActiveDropStepAtPoint(
  clientX: number,
  clientY: number,
  activeStepId: string | undefined
): string | null {
  if (!activeStepId || typeof document === 'undefined') return null;
  const elements = document.elementsFromPoint(clientX, clientY);
  for (const el of elements) {
    if (el instanceof HTMLElement) {
      const stepId = el.dataset.dropStepId;
      if (stepId && stepId === activeStepId) {
        return stepId;
      }
    }
  }
  return null;
}

export function HardwareWorkbench({
  scenario,
  progress,
  onDropHardware,
}: HardwareWorkbenchProps) {
  const steps = scenario.hardwareSteps ?? [];
  const items = scenario.draggableItems ?? [];
  const [dragSession, setDragSession] = useState<DragSession | null>(null);
  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);

  const dragSessionRef = useRef<DragSession | null>(null);
  dragSessionRef.current = dragSession;

  const activeStep = steps.find(
    (step) => !progress.completedHardwareStepIds.includes(step.id)
  );
  const activeStepIdRef = useRef<string | undefined>(activeStep?.id);
  activeStepIdRef.current = activeStep?.id;

  const onDropRef = useRef(onDropHardware);
  onDropRef.current = onDropHardware;

  const installedItemIds = new Set(
    steps
      .filter((s) => progress.completedHardwareStepIds.includes(s.id))
      .map((s) => s.expectedItemId)
  );

  useEffect(() => {
    if (!dragSession) return;

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      const current = dragSessionRef.current;
      if (!current) return;

      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const movedEnough = current.isDragging || Math.hypot(dx, dy) >= 4;

      const updated: DragSession = {
        ...current,
        clientX: e.clientX,
        clientY: e.clientY,
        isDragging: movedEnough,
      };
      dragSessionRef.current = updated;
      setDragSession(updated);

      if (movedEnough) {
        const hitStepId = findActiveDropStepAtPoint(
          e.clientX,
          e.clientY,
          activeStepIdRef.current
        );
        setHoveredStepId(hitStepId);
      }
    };

    const finishDrag = (e: globalThis.PointerEvent) => {
      const current = dragSessionRef.current;
      dragSessionRef.current = null;
      setDragSession(null);
      setHoveredStepId(null);

      if (!current || !current.isDragging) return;

      const hitStepId = findActiveDropStepAtPoint(
        e.clientX,
        e.clientY,
        activeStepIdRef.current
      );
      if (hitStepId) {
        onDropRef.current(hitStepId, current.item.id);
      }
    };

    const handleCancel = () => {
      dragSessionRef.current = null;
      setDragSession(null);
      setHoveredStepId(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', handleCancel);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', handleCancel);
    };
  }, [dragSession !== null]);

  const handleCardPointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    item: DraggableHardwareItem,
    canDrag: boolean
  ) => {
    if (!canDrag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();
    const session: DragSession = {
      item,
      startX: e.clientX,
      startY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      isDragging: false,
    };
    dragSessionRef.current = session;
    setDragSession(session);
  };

  return (
    <div className="space-y-5">
      {/* Interactive Hardware Rack / Cable Schematic Dropzones */}
      <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-100">
            منضدة التركيب التفاعلية — السحب والإفلات المباشر
          </h2>
          <span className="text-xs text-slate-400">
            {progress.resolved
              ? 'اكتمل التركيب بنجاح'
              : activeStep
                ? activeStep.title
                : ''}
          </span>
        </div>

        {/* Scenario 4 Layout: PC <-> Cable Dropzone <-> Switch Port */}
        {scenario.id === 4 && steps[0] && (
          <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:grid-cols-12">
            {/* PC Node */}
            <div className="rounded-lg border border-slate-700 bg-[#0B1120] p-3.5 text-center sm:col-span-3">
              <p dir="ltr" className="font-mono text-xs font-semibold text-sky-400">
                TEACHERS-PC-04
              </p>
              <p dir="ltr" className="mt-1 font-mono text-[11px] text-slate-400">
                192.168.30.14
              </p>
            </div>

            {/* Cable Dropzone */}
            <div
              data-drop-step-id={steps[0].id}
              data-testid={`dropzone-${steps[0].id}`}
              aria-label={steps[0].targetSlotLabel}
              className={`flex min-h-[104px] flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-colors duration-150 sm:col-span-6 ${
                progress.resolved
                  ? 'border-emerald-500/60 bg-emerald-500/10'
                  : hoveredStepId === steps[0].id
                    ? 'border-dashed border-sky-400 bg-sky-500/15'
                    : 'border-dashed border-red-500/50 bg-red-500/5'
              }`}
            >
              {progress.resolved ? (
                <>
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span className="text-sm font-semibold">
                      كابل شبكة سليم Cat6 (RJ-45) متصل
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full max-w-[220px] rounded-full bg-emerald-500" />
                  <span dir="ltr" className="mt-1.5 font-mono text-[11px] text-emerald-300">
                    LINK UP · 1000Mbps Full-Duplex
                  </span>
                </>
              ) : (
                <>
                  <Cable className="h-5 w-5 text-red-400" aria-hidden="true" />
                  <span className="mt-1.5 text-xs font-semibold text-slate-200">
                    {steps[0].targetSlotLabel}
                  </span>
                  <span className="mt-1 text-xs text-slate-400">
                    {hoveredStepId === steps[0].id
                      ? 'أفلت القطعة هنا لتركيبها'
                      : steps[0].targetHint}
                  </span>
                </>
              )}
            </div>

            {/* Switch Port Node */}
            <div className="rounded-lg border border-slate-700 bg-[#0B1120] p-3.5 text-center sm:col-span-3">
              <p dir="ltr" className="font-mono text-xs font-semibold text-slate-200">
                SW-STAFF-01 · Gi0/8
              </p>
              <p
                dir="ltr"
                className={`mt-1 font-mono text-[11px] font-medium ${
                  progress.resolved ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {progress.resolved ? 'LED: GREEN [UP]' : 'LED: OFF [DOWN]'}
              </p>
            </div>
          </div>
        )}

        {/* Scenario 5 Layout: Rack Bay U2 + Uplink to R1-CORE */}
        {scenario.id === 5 && steps.length >= 2 && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:grid-cols-12">
            {/* Step 1 Dropzone: Rack Bay U2 */}
            {(() => {
              const step1 = steps[0];
              const step1Done = progress.completedHardwareStepIds.includes(step1.id);

              return (
                <div
                  data-drop-step-id={step1.id}
                  data-testid={`dropzone-${step1.id}`}
                  aria-label={step1.targetSlotLabel}
                  className={`flex min-h-[124px] flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-colors duration-150 sm:col-span-5 ${
                    step1Done
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : hoveredStepId === step1.id
                        ? 'border-dashed border-sky-400 bg-sky-500/15'
                        : 'border-dashed border-red-500/50 bg-red-500/5'
                  }`}
                >
                  {step1Done ? (
                    <>
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Server className="h-5 w-5" aria-hidden="true" />
                        <span className="text-sm font-semibold">
                          مبدّل مُدار احتياطي مُثبت في U2
                        </span>
                      </div>
                      <span dir="ltr" className="mt-1.5 font-mono text-[11px] text-emerald-300">
                        PWR: ON · VLAN 40 READY
                      </span>
                    </>
                  ) : (
                    <>
                      <Server className="h-5 w-5 text-red-400" aria-hidden="true" />
                      <span className="mt-1.5 text-xs font-semibold text-slate-200">
                        {step1.targetSlotLabel}
                      </span>
                      <span className="mt-1 text-xs text-slate-400">
                        {hoveredStepId === step1.id
                          ? 'أفلت المبدّل البديل هنا'
                          : step1.targetHint}
                      </span>
                    </>
                  )}
                </div>
              );
            })()}

            {/* Step 2 Dropzone: Uplink Port */}
            {(() => {
              const step2 = steps[1];
              const step2Done = progress.completedHardwareStepIds.includes(step2.id);
              const step2Active = activeStep?.id === step2.id;

              return (
                <div
                  data-drop-step-id={step2.id}
                  data-testid={`dropzone-${step2.id}`}
                  aria-label={step2.targetSlotLabel}
                  className={`flex min-h-[124px] flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-colors duration-150 sm:col-span-4 ${
                    step2Done
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : !step2Active
                        ? 'border-slate-800 bg-[#0B1120] opacity-65'
                        : hoveredStepId === step2.id
                          ? 'border-dashed border-sky-400 bg-sky-500/15'
                          : 'border-dashed border-sky-500/60 bg-sky-500/5'
                  }`}
                >
                  {step2Done ? (
                    <>
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Cable className="h-5 w-5" aria-hidden="true" />
                        <span className="text-sm font-semibold">
                          وصلة Uplink متصلة بنجاح
                        </span>
                      </div>
                      <span dir="ltr" className="mt-1.5 font-mono text-[11px] text-emerald-300">
                        Gi0/1 ↔ R1-CORE [TRUNK UP]
                      </span>
                    </>
                  ) : !step2Active ? (
                    <>
                      <Lock className="h-5 w-5 text-slate-500" aria-hidden="true" />
                      <span className="mt-1.5 text-xs font-semibold text-slate-400">
                        {step2.targetSlotLabel}
                      </span>
                      <span className="mt-1 text-[11px] text-slate-500">
                        بانتظار تركيب المبدّل في U2 أولاً
                      </span>
                    </>
                  ) : (
                    <>
                      <Cable className="h-5 w-5 text-sky-400" aria-hidden="true" />
                      <span className="mt-1.5 text-xs font-semibold text-slate-100">
                        {step2.targetSlotLabel}
                      </span>
                      <span className="mt-1 text-xs text-sky-300">
                        {hoveredStepId === step2.id
                          ? 'أفلت كابل Uplink هنا'
                          : step2.targetHint}
                      </span>
                    </>
                  )}
                </div>
              );
            })()}

            {/* Core Router Reference Node */}
            <div className="flex flex-col items-center justify-center rounded-lg border border-slate-700 bg-[#0B1120] p-4 text-center sm:col-span-3">
              <p dir="ltr" className="font-mono text-xs font-semibold text-sky-400">
                R1-CORE · Gi0/1
              </p>
              <p
                dir="ltr"
                className={`mt-1.5 font-mono text-[11px] ${
                  progress.resolved ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {progress.resolved ? 'ONLINE · 192.168.40.0/24' : 'AWAITING UPLINK'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Draggable Hardware Parts Tray */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            صينية القطع والأجهزة القابلة للسحب
          </h3>
          <span className="text-xs text-slate-400">
            اسحب القطعة المناسبة وأفلتها داخل المنفذ المستهدف أعلاه
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const isInstalled = installedItemIds.has(item.id);
            const isBeingDragged =
              dragSession?.isDragging === true && dragSession.item.id === item.id;
            const canDrag = !isInstalled && !progress.resolved;
            const IconComponent = getHardwareIcon(item.kind);

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handleCardPointerDown(e, item, canDrag)}
                data-testid={`drag-item-${item.id}`}
                role="listitem"
                aria-disabled={!canDrag}
                className={`flex select-none touch-none items-center justify-between gap-3 rounded-lg border p-3.5 transition-colors duration-150 ${
                  isInstalled
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : isBeingDragged
                      ? 'border-dashed border-sky-400 bg-sky-500/10 opacity-50 cursor-grabbing'
                      : progress.resolved
                        ? 'border-slate-800 bg-[#0B1120] text-slate-400'
                        : 'border-slate-700 bg-[#0B1120] hover:border-sky-500/60 hover:bg-slate-900 cursor-grab'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                      isInstalled
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-sky-500/10 text-sky-400'
                    }`}
                  >
                    <IconComponent className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug text-slate-100">
                      {item.label}
                    </p>
                    <p dir="ltr" className="mt-0.5 font-mono text-[11px] leading-snug text-slate-400 text-right">
                      {item.spec}
                    </p>
                  </div>
                </div>

                {isInstalled ? (
                  <span className="shrink-0 text-xs font-semibold text-emerald-400">
                    تم التركيب
                  </span>
                ) : (
                  <GripVertical
                    className="h-4 w-4 shrink-0 text-slate-500"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Smooth Floating Drag Chip */}
      {dragSession?.isDragging && (
        <div
          aria-hidden="true"
          style={{
            left: `${dragSession.clientX}px`,
            top: `${dragSession.clientY}px`,
          }}
          className="pointer-events-none fixed z-50 flex w-72 -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-lg border border-sky-400 bg-[#0B1120]/95 p-3 shadow-xl shadow-black/50"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sky-500/20 text-sky-300">
            {(() => {
              const DragIcon = getHardwareIcon(dragSession.item.kind);
              return <DragIcon className="h-4 w-4" />;
            })()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-100 truncate">
              {dragSession.item.label}
            </p>
            <p dir="ltr" className="font-mono text-[10px] text-sky-300 truncate text-right">
              {dragSession.item.spec}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
