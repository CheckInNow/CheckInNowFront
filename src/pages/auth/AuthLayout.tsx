import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="mx-auto grid min-h-svh max-w-[1440px] lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-16">
          <Link
            to="/"
            className="relative z-10 w-fit text-lg font-semibold tracking-tight"
          >
            CheckInNow
          </Link>

          <div className="relative z-10 max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/65">
              Conference management, made simple
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Make <span className="text-accent">every</span> conference count.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-primary-foreground/75">
              One place to discover conferences, connect with people, and make
              the most of every event.
            </p>
          </div>

          <p className="relative z-10 text-sm text-primary-foreground/60">
            A more thoughtful way to bring people together.
          </p>

          <div
            aria-hidden="true"
            className="absolute -right-28 -top-24 size-96 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-48 -left-36 size-[30rem] rounded-full border border-white/10"
          />
        </aside>

        <section className="flex items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-md">
            <Link
              to="/"
              className="mb-10 inline-block text-lg font-semibold tracking-tight lg:hidden"
            >
              CheckInNow
            </Link>

            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {eyebrow}
              </p>
              <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>

            {children}

            <p className="mt-6 text-center text-xs text-muted-foreground">
              Secure account access for CheckInNow
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
