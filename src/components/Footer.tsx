import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-800/90 bg-[#090E1A] px-4 py-4 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center text-xs text-slate-400 sm:flex-row sm:text-start">
        <div className="flex items-center gap-2 text-slate-300">
          <ShieldCheck className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
          <p>
            هذه بيئة محاكاة تعليمية آمنة. يُمنع استخدام أدوات الشبكات خارج الأطر القانونية، ويُحظر إدخال بيانات شخصية حقيقية.
          </p>
        </div>
        <span className="shrink-0 text-slate-500">حارس الشبكة · NetGuardian</span>
      </div>
    </footer>
  );
}
