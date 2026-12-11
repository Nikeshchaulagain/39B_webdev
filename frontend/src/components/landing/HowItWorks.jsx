import Container from "../layout/Container";

const steps = [
  {
    title: "Create an account",
    text: "Sign up in under a minute and receive your unique Volunteer ID and personal QR pass.",
  },
  {
    title: "Discover & register",
    text: "Browse upcoming community activities, view their locations on a map, and reserve your spot.",
  },
  {
    title: "Scan QR & track impact",
    text: "Check in at the venue via QR code and view your verified hours and participation history.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          How it works
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">
          Simple, fast, and organized volunteering from registration to check-in.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
                {index + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
