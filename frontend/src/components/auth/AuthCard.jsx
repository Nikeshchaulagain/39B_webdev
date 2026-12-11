import { CalendarCheck2, QrCode, Users } from "lucide-react";
import Logo from "../ui/Logo";

const highlights = [
  {
    icon: Users,
    title: "Easy volunteer management",
    description: "Register, track and engage volunteers in one place.",
  },
  {
    icon: CalendarCheck2,
    title: "Smart activity scheduling",
    description: "Plan drives and events with live registrations.",
  },
  {
    icon: QrCode,
    title: "Fast QR attendance",
    description: "Check volunteers in within seconds using QR codes.",
  },
];

export default function AuthCard({
  sideTitle = "Together, we make a difference.",
  sideSubtitle = "Join volunteers across the community to organize activities, track attendance and build stronger neighbourhoods.",
  icon: HeaderIcon,
  topAction,
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Left branded green panel matching CVMS PDF Prototype */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-brand-950 via-brand-900 to-brand-800 p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute top-16 -right-12 h-56 w-56 rounded-full bg-brand-500/10" />

        <div className="relative z-10">
          <Logo dark showSubtitle />
        </div>

        <div className="relative z-10 my-auto py-8">
          <div className="mb-8 flex flex-wrap gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/25 text-brand-200">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">1,248</p>
                <p className="mt-1 text-[11px] text-brand-100/80">Total Volunteers</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/25 text-brand-200">
                <CalendarCheck2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">24</p>
                <p className="mt-1 text-[11px] text-brand-100/80">Active Activities</p>
              </div>
            </div>
          </div>

          <h2 className="max-w-md text-3xl font-extrabold tracking-tight xl:text-4xl">
            {sideTitle}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-100/85">
            {sideSubtitle}
          </p>

          <ul className="mt-8 space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-brand-200">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-brand-100/75">{item.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-brand-100/70">
          More Volunteers &bull; Stronger Communities
        </p>
      </aside>

      {/* Right form card panel */}
      <section className="flex items-center justify-center bg-slate-50 px-4 py-10 sm:px-8">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          {topAction && <div className="mb-4">{topAction}</div>}

          {HeaderIcon && (
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-200">
              <HeaderIcon className="h-5 w-5" />
            </div>
          )}

          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

          <div className="mt-6">{children}</div>

          {footer && (
            <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
          )}
        </div>
      </section>
    </div>
  );
}
