import { Link } from "react-router-dom";

const journeySteps = [
  {
    number: "01",
    title: "Discover",
    description: "Find a conference that fits your interests.",
  },
  {
    number: "02",
    title: "Register",
    description: "Manage your place and registration details.",
  },
  {
    number: "03",
    title: "Check in",
    description: "Arrive ready to take part.",
  },
];

export default function HomePage() {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-primary text-primary-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[42%] bg-background lg:block"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <div className="absolute -right-52 top-1/2 size-[38rem] -translate-y-1/2 rounded-full border border-primary/10" />
        <div className="absolute -right-28 top-1/2 size-[26rem] -translate-y-1/2 rounded-full border border-primary/10" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-md bg-accent text-sm font-semibold text-accent-foreground">
            C
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-tight">
              CheckInNow
            </span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-primary-foreground/55">
              Event access
            </span>
          </span>
        </Link>

        <span className="hidden text-xs font-medium uppercase tracking-[0.16em] text-primary-foreground/50 sm:block lg:text-primary/55">
          Find your place in the room
        </span>
      </header>

      <section className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-16">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-primary-foreground/65">
            <span className="h-px w-9 bg-accent" />
            Conferences start with a connection
          </div>

          <h1 className="mt-8 text-5xl font-medium leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Be there
            <br />
            for what
            <br />
            <span className="text-accent">matters.</span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-7 text-primary-foreground/70 sm:text-lg sm:leading-8">
            Discover conferences, manage your registration, and make the most
            of being there — all through CheckInNow.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-7 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              Create an account
            </Link>

            <Link
              to="/login"
              className="inline-flex h-12 items-center justify-center rounded-md border border-primary-foreground/25 px-7 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              Log in
            </Link>
          </div>
        </div>

        <div className="relative max-w-xl pt-4 lg:justify-self-end lg:pt-0 lg:text-foreground">
          <div className="mb-8 flex items-center gap-3 text-primary-foreground/65 lg:text-foreground/60">
            <span className="text-xs font-medium uppercase tracking-[0.18em]">
              How it works
            </span>
            <span className="h-px flex-1 bg-primary-foreground/20 lg:bg-foreground/15" />
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute bottom-8 left-[1.05rem] top-8 w-px bg-primary-foreground/20 lg:bg-foreground/20"
            />

            <ol className="relative">
              {journeySteps.map((step, index) => (
                <li
                  key={step.number}
                  className={`relative flex gap-5 py-6 ${
                    index < journeySteps.length - 1
                      ? "border-b border-primary-foreground/15 lg:border-foreground/15"
                      : ""
                  }`}
                >
                  <span className="z-10 grid size-9 shrink-0 place-items-center rounded-full border border-accent bg-primary text-xs font-medium text-accent">
                    {step.number}
                  </span>

                  <div className="pt-0.5">
                    <h2 className="text-lg font-medium tracking-tight">
                      {step.title}
                    </h2>
                    <p className="mt-1.5 max-w-sm text-sm leading-6 text-primary-foreground/60 lg:text-foreground/65">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-primary-foreground/15 px-5 py-5 text-xs text-primary-foreground/55 sm:px-8">
        <span>CheckInNow</span>
        <Link
          to="/confirm-email"
          className="transition-colors hover:text-accent lg:text-primary/70"
        >
          Have a confirmation link? Confirm your email
        </Link>
      </footer>
    </main>
  );
}
