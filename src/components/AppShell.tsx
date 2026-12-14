import { type ReactNode, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import { authorizedApiRequest } from "@/lib/api";
import { clearStoredTokens, getStoredTokens, isOrganizer } from "@/lib/auth";

type AppShellProps = {
  children: ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate();
  const [hasSession, setHasSession] = useState(() => Boolean(getStoredTokens()));
  const [canManageConferences] = useState(() => isOrganizer());
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authorizedApiRequest<void>("/api/identity/logout", {
        method: "POST",
      });
    } catch {
      // Ignorujemy błędy przy wylogowaniu i czyścimy sesję lokalnie
    } finally {
      clearStoredTokens();
      setHasSession(false);
      setSigningOut(false);
      navigate("/login");
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center gap-6 border-b border-border bg-card px-6 py-3">
        <Link to="/" className="inline-flex items-center">
          <BrandLogo className="h-9 w-auto text-foreground" />
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-muted-foreground md:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "text-primary" : "transition hover:text-primary"
            }
          >
            Discover
          </NavLink>

          {hasSession && (
            <NavLink
              to="/my-registrations"
              className={({ isActive }) =>
                isActive ? "text-primary" : "transition hover:text-primary"
              }
            >
              My registrations
            </NavLink>
          )}

          {canManageConferences && (
            <>
              <NavLink
                to="/organizer/conferences"
                className={({ isActive }) =>
                  isActive ? "text-primary" : "transition hover:text-primary"
                }
              >
                My conferences
              </NavLink>
              <NavLink
                to="/organizer/conferences/new"
                className={({ isActive }) =>
                  isActive ? "text-primary" : "transition hover:text-primary"
                }
              >
                Create conference
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex-1" />

        {hasSession ? (
          <div className="flex items-center gap-2.5">
            {canManageConferences && (
              <Link
                to="/organizer/conferences/new"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
              >
                + New conference
              </Link>
            )}
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-border bg-transparent px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary disabled:opacity-60"
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border-[1.5px] border-border bg-transparent px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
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
        )}
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 pt-7 pb-14">
        {children}
      </main>

      <footer className="pb-6 text-center text-xs text-muted-foreground">
        &copy; 2026 Check In Now &middot;{" "}
        <Link to="/confirm-email" className="underline hover:text-primary">
          Confirm email
        </Link>
      </footer>
    </div>
  );
}