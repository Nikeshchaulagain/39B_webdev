import { HeartHandshake } from "lucide-react";

export default function Logo({ dark = false, showSubtitle = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          dark ? "bg-white/15 text-white" : "bg-brand-600 text-white"
        }`}
      >
        <HeartHandshake className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <span
          className={`block text-lg font-bold tracking-tight ${
            dark ? "text-white" : "text-brand-800"
          }`}
        >
          CVMS
        </span>
        {showSubtitle && (
          <span
            className={`block text-[11px] font-medium ${
              dark ? "text-brand-100/80" : "text-slate-500"
            }`}
          >
            Community Volunteer Management System
          </span>
        )}
      </div>
    </div>
  );
}
