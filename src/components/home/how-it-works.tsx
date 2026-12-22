const steps = [
  {
    title: "Search by specialty and city",
    description:
      "Choose the care area you need and enter your city to see matching verified specialists.",
  },
  {
    title: "Compare verified specialists",
    description:
      "Review specialty, department, location, experience, and consultation fee from real WeCare profiles.",
  },
  {
    title: "Coordinate a visit",
    description:
      "Use the appointment and schedule workflow to find a time that works for you and the care team.",
  },
  {
    title: "Keep care in one place",
    description:
      "Return to your workspace for appointments, profile details, and the next step whenever you need it.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-brand-800 bg-brand-950 py-20 text-brand-50 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              Care in four clear steps.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-brand-50/65">
              From the first search to the follow-up, WeCare keeps the path
              visible and the next action close.
            </p>
          </div>

          <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="border-t border-brand-50/20 pt-5"
              >
                <span className="font-display text-2xl leading-none text-clay-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-brand-50">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-brand-50/65">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
