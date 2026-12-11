import Card from "../ui/Card";

export default function FeatureCard({ icon: Icon, title, description }) {
  return (
    <Card className="flex flex-col gap-3 transition hover:border-brand-300 hover:shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-200">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="text-sm leading-relaxed text-slate-600">{description}</p>
    </Card>
  );
}
