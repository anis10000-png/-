import type { DiagnosticToolId } from '../game/types';

interface NetworkTopologyProps {
  scenarioId: number;
  diagnosticsRun: DiagnosticToolId[];
  resolved: boolean;
}

export function NetworkTopology({
  scenarioId,
  diagnosticsRun,
  resolved,
}: NetworkTopologyProps) {
  if (scenarioId === 1) {
    const pingedGateway = diagnosticsRun.includes('ping-gateway');
    const checkedDns = diagnosticsRun.includes('check-dns') || diagnosticsRun.includes('ipconfig');

    return (
      <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-200">
            مخطط الشبكة المباشر — مختبر الحاسوب
          </span>
          <span className={resolved ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
            {resolved ? 'الحالة: متصل بالإنترنت' : 'الحالة: خطأ في ترجمة النطاقات (DNS)'}
          </span>
        </div>

        <div dir="ltr">
          <svg
            viewBox="0 0 720 144"
            className="h-auto w-full"
            role="img"
          aria-label="مخطط شبكة مختبر الحاسوب يوضح الحاسوب والموجه وخادم DNS"
        >
          {/* Connection lines */}
          <line
            x1="120"
            y1="72"
            x2="280"
            y2="72"
            stroke={pingedGateway || resolved ? '#10B981' : '#38BDF8'}
            strokeWidth="3"
          />
          <line
            x1="360"
            y1="72"
            x2="520"
            y2="72"
            stroke={resolved ? '#10B981' : checkedDns ? '#EF4444' : '#F59E0B'}
            strokeWidth="3"
            strokeDasharray={resolved ? undefined : '7 5'}
          />

          {/* Node 1: Lab PC */}
          <g transform="translate(24, 34)">
            <rect
              width="104"
              height="76"
              rx="8"
              fill="#111827"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />
            <text x="52" y="34" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="600">
              LAB-PC-12
            </text>
            <text x="52" y="54" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
              192.168.10.42
            </text>
          </g>

          {/* Node 2: Default Gateway */}
          <g transform="translate(268, 34)">
            <rect
              width="112"
              height="76"
              rx="8"
              fill="#111827"
              stroke={pingedGateway || resolved ? '#10B981' : '#475569'}
              strokeWidth="1.5"
            />
            <text x="56" y="34" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="600">
              البوابة (Gateway)
            </text>
            <text x="56" y="54" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
              192.168.10.1
            </text>
          </g>

          {/* Node 3: DNS Server */}
          <g transform="translate(512, 34)">
            <rect
              width="180"
              height="76"
              rx="8"
              fill="#111827"
              stroke={resolved ? '#10B981' : '#EF4444'}
              strokeWidth="2"
            />
            <text x="90" y="30" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="600">
              خادم DNS / الإنترنت
            </text>
            <text
              x="90"
              y="50"
              textAnchor="middle"
              fill={resolved ? '#34D399' : '#FCA5A5'}
              fontSize="11"
              fontFamily="monospace"
            >
              {resolved ? '192.168.10.2 [OK]' : '192.168.99.254 [ERR]'}
            </text>
          </g>
          </svg>
        </div>
      </div>
    );
  }

  if (scenarioId === 2) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-200">
            لوحة المبدّل المباشرة — جناح الإدارة (SW-ADMIN-01)
          </span>
          <span className={resolved ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
            {resolved
              ? 'المنفذ 4: معزول / المبدّل مستقر'
              : 'مؤشر أحمر نشط: حلقة ربط أو كابل معطوب في المنفذ 4'}
          </span>
        </div>

        <div dir="ltr">
          <svg
            viewBox="0 0 720 144"
            className="h-auto w-full"
            role="img"
          aria-label="مخطط المبدّل SW-ADMIN-01 يوضح حالة المنافذ الأربعة ومؤشر العطل في المنفذ 4"
        >
          {/* Switch Chassis */}
          <rect
            x="40"
            y="18"
            width="640"
            height="108"
            rx="10"
            fill="#111827"
            stroke={resolved ? '#10B981' : '#EF4444'}
            strokeWidth="2"
          />
          <text x="70" y="44" textAnchor="start" fill="#E2E8F0" fontSize="13" fontWeight="600" fontFamily="monospace">
            SW-ADMIN-01 · Layer 2 Managed Switch
          </text>
          <text
            x="650"
            y="44"
            textAnchor="end"
            fill={resolved ? '#34D399' : '#FCA5A5'}
            fontSize="11"
            fontFamily="monospace"
          >
            {resolved ? 'STP: STABLE' : 'FAULT LED: PORT 4'}
          </text>

          {/* 4 Ports */}
          {[
            { num: 'P1', label: 'Uplink', fault: false, x: 70 },
            { num: 'P2', label: 'المدير', fault: false, x: 222 },
            { num: 'P3', label: 'السكرتارية', fault: false, x: 374 },
            { num: 'P4', label: 'المنفذ 4', fault: !resolved, x: 526 },
          ].map((port) => (
            <g key={port.num} transform={`translate(${port.x}, 60)`}>
              <rect
                width="124"
                height="48"
                rx="6"
                fill="#0B1120"
                stroke={port.fault ? '#EF4444' : '#334155'}
                strokeWidth={port.fault ? '2' : '1.2'}
              />
              {/* Hardware LED */}
              <circle
                cx="18"
                cy="18"
                r="5.5"
                fill={port.fault ? '#EF4444' : resolved && port.num === 'P4' ? '#94A3B8' : '#10B981'}
              />
              <text x="108" y="22" textAnchor="end" fill="#F1F5F9" fontSize="11" fontFamily="monospace">
                {port.num}
              </text>
              <text
                x="62"
                y="39"
                textAnchor="middle"
                fill={port.fault ? '#FCA5A5' : '#94A3B8'}
                fontSize="10"
              >
                {port.num === 'P4'
                  ? resolved
                    ? 'معزول (آمن)'
                    : 'عطل / حلقة'
                  : port.label}
              </text>
            </g>
          ))}
          </svg>
        </div>
      </div>
    );
  }

  // Scenario 3
  const inspectedLogs = diagnosticsRun.includes('firewall-logs');
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-200">
          مخطط الأمن السيبراني — خادم المدرسة (SRV-SCHOOL-DB)
        </span>
        <span className={resolved ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
          {resolved ? 'تم حظر المصدر المشبوه · التوافر محمي' : 'هجوم نشط: استهلاك المعالج 97%'}
        </span>
      </div>

      <div dir="ltr">
        <svg
          viewBox="0 0 720 144"
          className="h-auto w-full"
          role="img"
          aria-label="مخطط جدار الحماية وخادم المدرسة أثناء محاولة هجوم حجب الخدمة"
        >
        {/* Traffic paths */}
        <line
          x1="185"
          y1="75"
          x2="310"
          y2="75"
          stroke={resolved ? '#64748B' : '#EF4444'}
          strokeWidth="3"
          strokeDasharray={resolved ? '4 4' : undefined}
        />
        <line
          x1="430"
          y1="75"
          x2="535"
          y2="75"
          stroke={resolved ? '#10B981' : '#F59E0B'}
          strokeWidth="3"
        />

        {/* Attacker Node */}
        <g transform="translate(24, 36)">
          <rect
            width="165"
            height="78"
            rx="8"
            fill="#111827"
            stroke={inspectedLogs || resolved ? '#EF4444' : '#64748B'}
            strokeWidth="1.5"
          />
          <text x="82.5" y="32" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="600">
            مصدر خارجي مشبوه
          </text>
          <text x="82.5" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="monospace">
            {inspectedLogs || resolved ? '185.220.101.47' : 'IP مجهول (فحص مطلوب)'}
          </text>
        </g>

        {/* Firewall Node */}
        <g transform="translate(300, 30)">
          <rect
            width="136"
            height="90"
            rx="8"
            fill="#111827"
            stroke={resolved ? '#10B981' : '#F59E0B'}
            strokeWidth="2"
          />
          <text x="68" y="34" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="600">
            جدار الحماية
          </text>
          <text
            x="68"
            y="54"
            textAnchor="middle"
            fill={resolved ? '#34D399' : '#FBBF24'}
            fontSize="11"
          >
            {resolved ? 'قاعدة حظر مفعّلة' : 'يسمح بالمرور حالياً'}
          </text>
          <text x="68" y="74" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            {resolved ? 'DENY 185.220.101.47' : 'POLICY: DEFAULT'}
          </text>
        </g>

        {/* Server Node */}
        <g transform="translate(532, 36)">
          <rect
            width="164"
            height="78"
            rx="8"
            fill="#111827"
            stroke={resolved ? '#10B981' : '#EF4444'}
            strokeWidth="1.8"
          />
          <text x="82" y="32" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="600">
            SRV-SCHOOL-DB
          </text>
          <text
            x="82"
            y="54"
            textAnchor="middle"
            fill={resolved ? '#34D399' : '#FCA5A5'}
            fontSize="11"
            fontFamily="monospace"
          >
            {resolved ? 'CPU: 18% [ONLINE]' : 'CPU: 97% [OVERLOAD]'}
          </text>
        </g>
        </svg>
      </div>
    </div>
  );
}
