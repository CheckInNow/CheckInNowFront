import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";

type AuthLayoutProps = {
  activeTab?: "login" | "register";
  maxWidthClass?: string;
  children: ReactNode;
};

export default function AuthLayout({
  activeTab,
  maxWidthClass = "max-w-[440px]",
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1200px] items-center gap-7 px-6 py-3">
          <Link to="/" className="inline-flex shrink-0 items-center">
            <BrandLogo className="h-9 w-auto shrink-0 text-foreground" />
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-semibold text-muted-foreground md:flex">
            <Link to="/" className="transition hover:text-primary">
              Discover
            </Link>
            <Link to="/login" className="transition hover:text-primary">
              Conferences
            </Link>
            <Link to="/register" className="transition hover:text-primary">
              Post a conference
            </Link>
            <Link to="/login" className="transition hover:text-primary">
              My dashboard
            </Link>
          </nav>

          <div className="flex-1" />

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/login"
              className={`inline-flex items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "login"
                  ? "bg-secondary text-primary"
                  : "border-[1.5px] border-border bg-transparent text-foreground hover:border-primary hover:text-primary"
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-6 py-10">
        <div
          className={`w-full ${maxWidthClass} rounded-[18px] border border-border bg-card p-6 sm:p-7`}
        >
          <div className="mx-auto mb-3.5 flex justify-center">
            <BrandLogo
              variant="mark"
              className="h-14 w-auto text-foreground"
            />
          </div>

          {activeTab && (
            <div className="mb-5 flex border-b border-border">
              <Link
                to="/login"
                className={`flex-1 border-b-[3px] py-2.5 text-center text-sm font-semibold transition ${
                  activeTab === "login"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className={`flex-1 border-b-[3px] py-2.5 text-center text-sm font-semibold transition ${
                  activeTab === "register"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign up
              </Link>
            </div>
          )}

          {children}
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-muted-foreground">
        © 2027 Check In Now ·{" "}
        <Link to="/confirm-email" className="underline hover:text-primary">
          Confirm email
        </Link>
      </footer>
    </div>
  );
}