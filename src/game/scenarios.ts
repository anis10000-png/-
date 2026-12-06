import type { ScenarioDefinition } from './types';

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 1,
    title: 'انقطاع الإنترنت في مختبر الحاسوب',
    levelLabel: 'مستوى مبتدئ',
    osiFocus: 'طبقة الشبكة (Layer 3) وطبقة التطبيقات (Layer 7)',
    deviceName: 'LAB-PC-12',
    summary:
      'أبلغ معلم الحاسوب أن الجهاز LAB-PC-12 في المختبر لا يفتح أي موقع ويب، لكنه يستطيع الوصول إلى الملفات المشتركة على الحواسيب المجاورة داخل المختبر.',
    symptom: 'تعذّر تصفح الإنترنت مع استمرار الاتصال المحلي بالشبكة.',
    primaryDiagnosticId: 'check-dns',
    interactionMode: 'decision',
    tools: [
      {
        id: 'ping-gateway',
        label: 'Ping البوابة الافتراضية',
        command: 'ping -c 4 192.168.10.1',
        shortDesc: 'اختبار الوصول إلى الموجّه المحلي عبر ICMP',
        outputLines: [
          { type: 'output', text: 'PING 192.168.10.1 (192.168.10.1): 56 data bytes' },
          { type: 'output', text: '64 bytes from 192.168.10.1: icmp_seq=0 ttl=64 time=0.91 ms' },
          { type: 'output', text: '64 bytes from 192.168.10.1: icmp_seq=1 ttl=64 time=1.04 ms' },
          { type: 'output', text: '64 bytes from 192.168.10.1: icmp_seq=2 ttl=64 time=0.88 ms' },
          { type: 'output', text: '64 bytes from 192.168.10.1: icmp_seq=3 ttl=64 time=0.95 ms' },
          {
            type: 'success',
            text: '--- 192.168.10.1 ping statistics: 4 packets transmitted, 4 received, 0% packet loss ---',
          },
        ],
      },
      {
        id: 'ipconfig',
        label: 'فحص IPConfig',
        command: 'ipconfig /all',
        shortDesc: 'عرض عنوان IP وقناع الشبكة وخادم DNS',
        outputLines: [
          { type: 'output', text: 'Ethernet adapter Lab-NIC:' },
          { type: 'output', text: '   IPv4 Address . . . . . : 192.168.10.42' },
          { type: 'output', text: '   Subnet Mask  . . . . . : 255.255.255.0' },
          { type: 'output', text: '   Default Gateway  . . . : 192.168.10.1' },
          { type: 'warning', text: '   DNS Servers  . . . . . : 192.168.99.254  [UNREACHABLE]' },
        ],
      },
      {
        id: 'check-dns',
        label: 'فحص DNS',
        command: 'nslookup school-portal.edu.local',
        shortDesc: 'اختبار ترجمة أسماء النطاقات إلى عناوين IP',
        outputLines: [
          { type: 'output', text: 'Server:  192.168.99.254' },
          { type: 'output', text: 'Address: 192.168.99.254#53' },
          { type: 'error', text: ';; connection timed out; no servers could be reached' },
          {
            type: 'warning',
            text: 'Hint: Direct ICMP ping to 8.8.8.8 succeeds, but domain name resolution fails on 192.168.99.254.',
          },
        ],
      },
    ],
    options: [
      {
        id: 'fix-dns',
        label: 'تصحيح عنوان خادم الـ DNS إلى العنوان المعتمد (192.168.10.2)',
        isCorrect: true,
        osiLayer: 'طبقة التطبيقات (Layer 7) وطبقة الشبكة (Layer 3)',
        feedback:
          'قرار سليم! نجح فحص Ping للبوابة الافتراضية مما يثبت سلامة الطبقة الفيزيائية وطبقة الشبكة محلياً، بينما أظهر فحص DNS وIPConfig أن المشكلة في عنوان خادم DNS غير الصحيح (Layer 7).',
      },
      {
        id: 'replace-cable',
        label: 'استبدال كابل الشبكة (RJ-45) في الحاسوب',
        isCorrect: false,
        osiLayer: 'الطبقة الفيزيائية (Layer 1)',
        feedback:
          'خيار غير دقيق. الكابل سليم لأن الحاسوب يتصل بالأجهزة المجاورة وبالبوابة الافتراضية دون فقدان حزم، لذا العطل ليس في الطبقة الفيزيائية (Layer 1).',
      },
      {
        id: 'change-subnet',
        label: 'تغيير قناع الشبكة الفرعية (Subnet Mask) إلى 255.255.0.0',
        isCorrect: false,
        osiLayer: 'طبقة الشبكة (Layer 3)',
        feedback:
          'خيار خاطئ. عنوان IP وقناع الشبكة يطابقان البوابة الافتراضية 192.168.10.1، وتغييره قد يقطع الاتصال المحلي بدلاً من حل مشكلة ترجمة الأسماء.',
      },
    ],
    resolutionMessage: 'تم تحديث إعدادات خادم DNS بنجاح وعادت خدمة تصفح الإنترنت في المختبر.',
  },
  {
    id: 2,
    title: 'توقف الشبكة وإضاءة مؤشر أحمر على المبدّل',
    levelLabel: 'مستوى متوسط',
    osiFocus: 'الطبقة الفيزيائية (Layer 1) وطبقة ربط البيانات (Layer 2)',
    deviceName: 'SW-ADMIN-01',
    summary:
      'انقطع الاتصال تماماً عن جميع أجهزة جناح الإدارة، ولوحظ إضاءة مؤشر تحذير أحمر متكرر على المبدّل الرئيسي SW-ADMIN-01.',
    symptom: 'شلل كامل في الشبكة المحلية للجناح وإضاءة مؤشر خطأ على المبدّل.',
    primaryDiagnosticId: 'check-ports',
    interactionMode: 'decision',
    tools: [
      {
        id: 'check-ports',
        label: 'فحص حالة المنافذ',
        command: 'show interfaces status | include Gi0/1-4',
        shortDesc: 'قراءة حالة منافذ المبدّل وأخطاء الربط والحلقات',
        outputLines: [
          { type: 'output', text: 'Port    Name            Status        Vlan   Duplex  Speed' },
          { type: 'output', text: 'Gi0/1   Admin-Uplink    connected     10     full    1000' },
          { type: 'output', text: 'Gi0/2   Principal-PC    connected     10     full    1000' },
          { type: 'output', text: 'Gi0/3   Secretary-PC    connected     10     full    1000' },
          {
            type: 'error',
            text: 'Gi0/4   Admin-Port-4    err-disabled  10     a-full  100   [RED LED: LOOP / CRC 14820]',
          },
          {
            type: 'warning',
            text: '%SPANTREE-2-LOOP_DETECTED: Switching loop or damaged cable detected on Gi0/4.',
          },
        ],
      },
      {
        id: 'ping-admin',
        label: 'Ping شبكة الإدارة',
        command: 'ping -c 4 192.168.20.1',
        shortDesc: 'اختبار استجابة البوابة في جناح الإدارة',
        outputLines: [
          { type: 'output', text: 'PING 192.168.20.1 (192.168.20.1): 56 data bytes' },
          { type: 'error', text: 'Request timeout for icmp_seq 0' },
          { type: 'error', text: 'Request timeout for icmp_seq 1' },
          { type: 'error', text: 'Request timeout for icmp_seq 2' },
          {
            type: 'error',
            text: '--- 192.168.20.1 ping statistics: 4 transmitted, 0 received, 100% packet loss ---',
          },
        ],
      },
      {
        id: 'reboot-router',
        label: 'إعادة تشغيل الموجّه',
        command: 'reload router R1-CORE',
        shortDesc: 'إعادة تشغيل موجّه الطبقة الثالثة ومراقبة الحالة',
        outputLines: [
          { type: 'output', text: 'Restarting R1-CORE routing engine...' },
          { type: 'output', text: 'R1-CORE interfaces UP after 4.2s.' },
          {
            type: 'warning',
            text: 'Alert: SW-ADMIN-01 Port Gi0/4 RED LED remains ON. Broadcast storm continues on Layer 2.',
          },
        ],
      },
    ],
    options: [
      {
        id: 'isolate-port4',
        label: 'فصل المنفذ 4 ومعالجة الكابل المعطوب لإزالة حلقة الربط (Loop)',
        isCorrect: true,
        osiLayer: 'الطبقة الفيزيائية (Layer 1) وطبقة ربط البيانات (Layer 2)',
        feedback:
          'أحسنت! أظهر فحص المنافذ وجود عطل فيزيائي وأخطاء CRC وحلقة ربط (Switching Loop) في المنفذ 4 على طبقة ربط البيانات (Layer 2) والطبقة الفيزيائية (Layer 1)، وعزله يعيد استقرار المبدّل فوراً.',
      },
      {
        id: 'disable-firewall',
        label: 'تعطيل جدار الحماية مؤقتاً لتمرير الحزم',
        isCorrect: false,
        osiLayer: 'طبقة الشبكة والنقل (Layers 3-4)',
        feedback:
          'قرار غير صحيح. جدار الحماية يعمل في الطبقات العليا ولا علاقة له بتوقف المبدّل أو حلقة الربط في الطبقة الثانية (Layer 2)، كما أن تعطيله يُعرّض الشبكة للخطر.',
      },
      {
        id: 'manual-ip-admin',
        label: 'تعيين عناوين IP ثابتة لأجهزة الإدارة',
        isCorrect: false,
        osiLayer: 'طبقة الشبكة (Layer 3)',
        feedback:
          'قرار خاطئ. لا يمكن لحزم طبقة الشبكة (Layer 3) المرور بينما تعاني طبقة ربط البيانات (Layer 2) من عاصفة بث ناتجة عن حلقة في المنفذ 4.',
      },
    ],
    resolutionMessage: 'تم عزل المنفذ 4 وإزالة حلقة الربط، وانطفأ مؤشر التحذير الأحمر وعاد جناح الإدارة للعمل.',
  },
  {
    id: 3,
    title: 'بطء شديد ومحاولات اختراق لخادم المدرسة',
    levelLabel: 'مستوى متقدم',
    osiFocus: 'طبقة الشبكة والنقل والتطبيقات — أمن المعلومات (Layers 3, 4, 7)',
    deviceName: 'SRV-SCHOOL-DB',
    summary:
      'يعاني خادم المدرسة الرئيسي من بطء شديد يهدد بتعطّل بوابة الدرجات، مع بلاغات عن آلاف محاولات الدخول المتزامنة.',
    symptom: 'استهلاك حرج لموارد الخادم وتدفّق غير طبيعي من عنوان خارجي مشبوه.',
    primaryDiagnosticId: 'firewall-logs',
    interactionMode: 'decision',
    tools: [
      {
        id: 'firewall-logs',
        label: 'فحص سجلات جدار الحماية',
        command: 'tail -n 6 /var/log/firewall-sec.log',
        shortDesc: 'مراجعة حركة المرور الواردة وتنبيهات جدار الحماية',
        outputLines: [
          {
            type: 'warning',
            text: '[ALERT] SRC=185.220.101.47 DST=10.0.1.50 PROTO=TCP DPT=443 SYN_FLOOD (4,210 req/s)',
          },
          {
            type: 'error',
            text: '[AUTH_FAIL] SRC=185.220.101.47 DPT=22 user=admin attempts=980 in 12s (Brute Force)',
          },
          {
            type: 'error',
            text: '[AUTH_FAIL] SRC=185.220.101.47 DPT=22 user=root attempts=1,140 in 15s',
          },
          {
            type: 'warning',
            text: 'Summary: Single external IP 185.220.101.47 generating 94% of abnormal server traffic.',
          },
        ],
      },
      {
        id: 'check-blocklist',
        label: 'فحص قواعد حظر IP',
        command: 'fw-cli rules list --filter 185.220.101.47',
        shortDesc: 'التحقق من وجود قاعدة حظر فعّالة لعنوان الـ IP المشبوه',
        outputLines: [
          { type: 'output', text: 'Active Firewall Policy: PERMISSIVE_DEFAULT' },
          { type: 'warning', text: 'Rule match for 185.220.101.47: NONE (0 deny rules configured)' },
          { type: 'output', text: 'Current active sockets from 185.220.101.47: 1,840' },
        ],
      },
      {
        id: 'check-server-load',
        label: 'فحص موارد الخادم',
        command: 'top -b -n 1 | head -n 5',
        shortDesc: 'قياس استهلاك المعالج والذاكرة والخدمات النشطة',
        outputLines: [
          { type: 'warning', text: 'CPU Usage: 97.4% (httpd / sshd connection threads saturated)' },
          { type: 'output', text: 'Memory Usage: 88.1% (14.1 GB / 16.0 GB)' },
          {
            type: 'output',
            text: 'Note: Turning off the server will disconnect 420 active student & teacher sessions.',
          },
        ],
      },
    ],
    options: [
      {
        id: 'block-ip-firewall',
        label: 'تفعيل قاعدة حظر لعنوان IP المشبوه (185.220.101.47) وتحديد معدل الطلبات',
        isCorrect: true,
        osiLayer: 'طبقات الشبكة والنقل والتطبيقات (Layers 3, 4, 7)',
        feedback:
          'قرار احترافي! أظهرت سجلات جدار الحماية هجوم حجب خدمة وتخمين كلمات مرور (DoS / Brute Force) من العنوان 185.220.101.47. حظره في جدار الحماية يوقف الهجوم ويحافظ على توافر الخدمة للطلاب.',
      },
      {
        id: 'shutdown-server',
        label: 'إيقاف خادم المدرسة عن العمل فوراً',
        isCorrect: false,
        osiLayer: 'أمن المعلومات — مبدأ التوافر (Availability)',
        feedback:
          'خيار غير مناسب! إيقاف الخادم بالكامل يحقق هدف المهاجم في تعطيل الخدمة (Denial of Service) ويمنع المعلمين والطلاب من استخدام النظام بدلاً من صدّ المهاجم فقط.',
      },
      {
        id: 'flush-dns-clients',
        label: 'مسح ذاكرة DNS المؤقتة في أجهزة الطلاب',
        isCorrect: false,
        osiLayer: 'طبقة التطبيقات (Layer 7)',
        feedback:
          'خيار غير فعّال. المشكلة ليست في عناوين DNS لدى الطلاب، بل في هجوم خارجي متكرر يستهدف منافذ الخادم مباشرة.',
      },
    ],
    resolutionMessage: 'تم تفعيل قاعدة الحظر في جدار الحماية وصدّ الهجوم بنجاح مع استقرار أداء الخادم.',
  },
  {
    id: 4,
    title: 'استبدال كابل شبكة تالف في قاعة المعلمين',
    levelLabel: 'تطبيق عملي · الطبقة الفيزيائية',
    osiFocus: 'الطبقة الفيزيائية (Layer 1 — الكابلات والمنافذ)',
    deviceName: 'TEACHERS-PC-04',
    summary:
      'انقطع الاتصال نهائياً عن حاسوب قاعة المعلمين (TEACHERS-PC-04) مع انطفاء ضوء المنفذ، بعد تحريك مكتب قريب وتلف الكابل الواصل بين الحاسوب ومبدّل القاعة.',
    symptom: 'انطفاء مؤشر الربط (Link LED) في المنفذ Gi0/8 وتعذّر إرسال أي إشارة.',
    primaryDiagnosticId: 'cable-test',
    interactionMode: 'hardware-drag',
    tools: [
      {
        id: 'cable-test',
        label: 'فحص الكابل (TDR)',
        command: 'test cable-diagnostics tdr interface Gi0/8',
        shortDesc: 'فحص سلامة الأسلاك النحاسية داخل الكابل وتحديد موقع القطع',
        outputLines: [
          { type: 'output', text: 'TDR test started on interface Gi0/8 (Cat6 Patch Cord)...' },
          { type: 'error', text: 'Pair A (1-2): Open circuit at 2.4 meters [BROKEN WIRE]' },
          { type: 'error', text: 'Pair B (3-6): Short fault at 2.4 meters [DAMAGED RJ-45]' },
          {
            type: 'warning',
            text: 'Result: Physical Cat6 cable replacement required between TEACHERS-PC-04 and Gi0/8.',
          },
        ],
      },
      {
        id: 'ping-staff',
        label: 'Ping جهاز المعلمين',
        command: 'ping -c 4 192.168.30.14',
        shortDesc: 'اختبار الوصول إلى حاسوب قاعة المعلمين',
        outputLines: [
          { type: 'output', text: 'PING 192.168.30.14 (192.168.30.14): 56 data bytes' },
          { type: 'error', text: 'Request timeout for icmp_seq 0' },
          { type: 'error', text: 'Request timeout for icmp_seq 1' },
          {
            type: 'error',
            text: '--- 192.168.30.14 ping statistics: 4 transmitted, 0 received, 100% packet loss ---',
          },
        ],
      },
      {
        id: 'switch-port-log',
        label: 'فحص سجل المبدّل',
        command: 'show logging | include Gi0/8',
        shortDesc: 'مراجعة آخر تغيّر لحالة المنفذ Gi0/8',
        outputLines: [
          { type: 'warning', text: '%LINK-3-UPDOWN: Interface GigabitEthernet0/8, changed state to down' },
          { type: 'output', text: '%LINEPROTO-5-UPDOWN: Line protocol on Interface Gi0/8, changed state to down' },
        ],
      },
    ],
    options: [],
    hardwareSteps: [
      {
        id: 'install-cat6-cable',
        title: 'استبدال الكابل التالف بكابل شبكة مناسب',
        targetSlotLabel: 'مسار التوصيل: TEACHERS-PC-04 ↔ SW-STAFF-01 (Gi0/8)',
        targetHint: 'اسحب الكابل السليم المناسب وأفلته داخل مسار التوصيل هنا',
        expectedItemId: 'cat6-cable',
        successOsiLayer: 'الطبقة الفيزيائية (Layer 1)',
        successFeedback:
          'تركيب ممتاز! كابل Cat6 (RJ-45) السليم أعاد الإشارة الكهربائية على الأزواج الثمانية، فأضاء مؤشر الربط الأخضر وعادت الحزم للعمل في الطبقة الفيزيائية (Layer 1).',
      },
    ],
    draggableItems: [
      {
        id: 'cat6-cable',
        label: 'كابل شبكة سليم Cat6 (RJ-45)',
        kind: 'cable',
        spec: 'Ethernet 1Gbps · 8-Pin Straight-Through',
        wrongDropOsiLayer: 'الطبقة الفيزيائية (Layer 1)',
        wrongDropFeedback: '',
      },
      {
        id: 'rj11-phone-cable',
        label: 'كابل هاتف أرضي (RJ-11)',
        kind: 'cable',
        spec: 'Telephony · 4-Pin Narrow Connector',
        wrongDropOsiLayer: 'الطبقة الفيزيائية (Layer 1)',
        wrongDropFeedback:
          'تركيب خاطئ! كابل الهاتف RJ-11 يحتوي على 4 أسلاك ضيقة لنقل الصوت فقط ولا يتوافق مع منافذ بطاقات الشبكة Ethernet RJ-45.',
      },
      {
        id: 'power-cord',
        label: 'كابل طاقة كهربائي (AC Power)',
        kind: 'accessory',
        spec: '220V Electrical Supply Cord',
        wrongDropOsiLayer: 'الطبقة الفيزيائية (Layer 1)',
        wrongDropFeedback:
          'تركيب غير صحيح! كابل الطاقة يزود الجهاز بالكهرباء فقط ولا ينقل إشارات البيانات الشبكية بين الحاسوب والمبدّل.',
      },
    ],
    resolutionMessage: 'تم استبدال كابل Cat6 بنجاح، وأضاء مؤشر Gi0/8 باللون الأخضر وعاد الاتصال في قاعة المعلمين.',
  },
  {
    id: 5,
    title: 'تركيب مبدّل احتياطي وتوصيل وصلة Uplink في مختبر الروبوتات',
    levelLabel: 'تطبيق عملي متقدم · تركيب عتاد',
    osiFocus: 'الطبقة الفيزيائية وربط البيانات (Layers 1 & 2 — Rack & Switch Uplink)',
    deviceName: 'SW-ROBOTICS-01',
    summary:
      'تلف مزود الطاقة الداخلي للمبدّل الفرعي SW-ROBOTICS-01 في مختبر الروبوتات فتوقف بالكامل. عليك تركيب مبدّل احتياطي مُدار داخل خزانة الشبكة (Rack) ثم توصيل كابل الربط الصاعد (Uplink) بالموجّه الرئيسي.',
    symptom: 'انطفاء كامل لوحدة المبدّل داخل الخزانة وانقطاع مختبر الروبوتات عن الموجّه R1-CORE.',
    primaryDiagnosticId: 'check-psu',
    interactionMode: 'hardware-drag',
    tools: [
      {
        id: 'check-psu',
        label: 'فحص الطاقة والمبدّل',
        command: 'show environment power SW-ROBOTICS-01',
        shortDesc: 'التحقق من حالة مزود الطاقة والعتاد داخل الخزانة',
        outputLines: [
          { type: 'error', text: 'Device: SW-ROBOTICS-01 [Rack Bay U2] -> STATUS: OFFLINE' },
          { type: 'error', text: 'PSU-MAIN: CRITICAL FAILURE (0V Output / Thermal Shutdown)' },
          {
            type: 'warning',
            text: 'Action Required: Replace failed unit with Backup Managed Switch in Bay U2, then connect Uplink to R1-CORE.',
          },
        ],
      },
      {
        id: 'ping-robotics',
        label: 'Ping مختبر الروبوتات',
        command: 'ping -c 4 192.168.40.1',
        shortDesc: 'اختبار الوصول إلى شبكة مختبر الروبوتات',
        outputLines: [
          { type: 'output', text: 'PING 192.168.40.1 (192.168.40.1): 56 data bytes' },
          { type: 'error', text: 'From 10.0.0.1 icmp_seq=1 Destination Host Unreachable' },
          { type: 'error', text: '--- 192.168.40.1 ping statistics: 100% packet loss ---' },
        ],
      },
      {
        id: 'check-uplink-route',
        label: 'فحص منفذ الموجّه الرئيسي',
        command: 'show interfaces R1-CORE Gi0/1',
        shortDesc: 'التأكد من جاهزية الموجّه لاستقبال وصلة المبدّل الصاعدة',
        outputLines: [
          { type: 'success', text: 'R1-CORE Gi0/1 is admin UP, VLAN 40 trunk configured and ready.' },
          { type: 'warning', text: 'Line protocol is down (waiting for Uplink cable from Rack Bay U2).' },
        ],
      },
    ],
    options: [],
    hardwareSteps: [
      {
        id: 'mount-backup-switch',
        title: 'الخطوة 1: تركيب المبدّل الاحتياطي في خزانة الشبكة',
        targetSlotLabel: 'خزانة الشبكة — الفتحة U2 (Switch Rack Bay)',
        targetHint: 'اسحب الجهاز الشبكي البديل وأفلته داخل الفتحة U2',
        expectedItemId: 'backup-managed-switch',
        successOsiLayer: 'طبقة ربط البيانات (Layer 2)',
        successFeedback:
          'تم تثبيت المبدّل الاحتياطي وتشغيله بنجاح! انتقل الآن إلى الخطوة 2 لسحب كابل الربط الصاعد (Uplink) وتوصيله بالموجّه.',
      },
      {
        id: 'connect-uplink-cable',
        title: 'الخطوة 2: توصيل كابل Uplink بين المبدّل الجديد والموجّه R1-CORE',
        targetSlotLabel: 'منفذ الربط الصاعد (Switch Gi0/1 ↔ Router R1-CORE)',
        targetHint: 'اسحب كابل Uplink وأفلته هنا لإكمال الربط مع الموجّه',
        expectedItemId: 'uplink-cat6-cable',
        successOsiLayer: 'الطبقة الفيزيائية وربط البيانات (Layers 1 & 2)',
        successFeedback:
          'عمل رائع! تم تركيب المبدّل الاحتياطي وتوصيل وصلة Uplink بالموجّه الرئيسي بنجاح، مما أعاد شبكة مختبر الروبوتات للعمل بكامل طاقتها.',
      },
    ],
    draggableItems: [
      {
        id: 'backup-managed-switch',
        label: 'مبدّل مُدار احتياطي (Switch 24-Port)',
        kind: 'switch',
        spec: 'Layer 2 Rackmount · VLAN 40 Ready',
        wrongDropOsiLayer: 'طبقة ربط البيانات (Layer 2)',
        wrongDropFeedback:
          'موضع غير صحيح! هذه القطعة هي مبدّل كامل يُركّب أولاً في فتحة الخزانة U2 وليس داخل منفذ الكابل.',
      },
      {
        id: 'uplink-cat6-cable',
        label: 'كابل توصيل صاعد (Cat6 Uplink)',
        kind: 'cable',
        spec: 'Trunk Link · Switch Gi0/1 <-> R1-CORE',
        wrongDropOsiLayer: 'الطبقة الفيزيائية (Layer 1)',
        wrongDropFeedback:
          'ترتيب غير صحيح! تحتاج فتحة الخزانة U2 إلى تركيب المبدّل الاحتياطي أولاً قبل توصيل كابل Uplink.',
      },
      {
        id: 'wifi-extender',
        label: 'مكرر إشارة لاسلكي منزلي (Wi-Fi Extender)',
        kind: 'switch',
        spec: 'Home Repeater · No Rack / No VLAN',
        wrongDropOsiLayer: 'طبقة ربط البيانات (Layer 2)',
        wrongDropFeedback:
          'قطعة غير مناسبة! مكرر الواي فاي المنزلي لا يصلح كبديل لمبدّل خزانة مُدار ولا يدعم منافذ المختبر السلكية أو شبكات VLAN.',
      },
      {
        id: 'power-adapter-12v',
        label: 'محول طاقة خارجي (12V DC Adapter)',
        kind: 'accessory',
        spec: 'Low-Voltage External Brick',
        wrongDropOsiLayer: 'الطبقة الفيزيائية (Layer 1)',
        wrongDropFeedback:
          'خيار غير صحيح! وحدة التغذية الداخلية للمبدّل القديم معطلة ولا يمكن تشغيل مبدّل خزانة صناعي عبر محول 12 فولت خارجي.',
      },
    ],
    resolutionMessage: 'تم تركيب المبدّل الاحتياطي وتوصيل وصلة Uplink بنجاح وعاد مختبر الروبوتات للاتصال.',
  },
];
