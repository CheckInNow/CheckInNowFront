import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { ApiError } from "@/lib/api";
import { getStoredTokens } from "@/lib/auth";
import { formatDateRange } from "@/lib/dateFormat";
import {
  type MyRegistrationItem,
  type RegistrationTicketResponse,
  cancelRegistration,
  getMyRegistrations,
  getRegistrationTicket,
} from "@/lib/registrations";

export default function MyRegistrationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<MyRegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] =
    useState<RegistrationTicketResponse | null>(null);

  const refreshRegistrations = useCallback(async () => {
    if (!getStoredTokens()) {
      navigate("/login", { replace: true });
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await getMyRegistrations(1, 50);
      setItems(response.items);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your registrations.",
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!getStoredTokens()) {
      navigate("/login", { replace: true });
      return;
    }

    let cancelled = false;

    getMyRegistrations(1, 50)
      .then((response) => {
        if (cancelled) {
          return;
        }
        setError("");
        setItems(response.items);
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        if (err instanceof ApiError && err.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Could not load your registrations.",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function handleViewTicket(item: MyRegistrationItem) {
    setBusyId(item.id);
    setError("");
    try {
      const ticket = await getRegistrationTicket(item.conferenceId, item.id);
      setActiveTicket(ticket);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load ticket.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(item: MyRegistrationItem) {
    setBusyId(item.id);
    setError("");
    try {
      await cancelRegistration(item.conferenceId, item.id);
      if (activeTicket?.conferenceId === item.conferenceId) {
        setActiveTicket(null);
      }
      await refreshRegistrations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not cancel registration.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
            Attendee pass
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            My registrations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Conferences you are registered for, tickets and schedule links.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
        >
          Browse conferences
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}

      {activeTicket && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-secondary p-5">
          <div>
            <p className="text-xs font-semibold text-primary">Ticket code</p>
            <h2 className="mt-0.5 text-base font-bold">
              {activeTicket.conferenceName}
            </h2>
            <p className="mt-1 font-mono text-xs font-semibold text-foreground">
              {activeTicket.ticketCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTicket(null)}
            className="cursor-pointer rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 space-y-3">
          {[0, 1].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-[18px] border border-border bg-card p-5"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-[18px] border border-border bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">No registrations yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Open any upcoming conference and register to reserve your spot.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-border bg-card p-5"
            >
              <div>
                <p className="text-xs font-semibold text-primary">
                  {formatDateRange(item.startDate, item.endDate)}
                </p>
                <h2 className="mt-1 text-base font-bold">
                  {item.conferenceName}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.location}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/conferences/${item.conferenceId}`}
                  className="inline-flex items-center justify-center rounded-xl border border-border px-3.5 py-2 text-xs font-semibold hover:border-primary hover:text-primary"
                >
                  Open agenda & plan
                </Link>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleViewTicket(item)}
                  className="cursor-pointer rounded-xl bg-secondary px-3.5 py-2 text-xs font-semibold text-primary transition hover:opacity-90 disabled:opacity-60"
                >
                  View ticket
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleCancel(item)}
                  className="cursor-pointer rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-destructive transition hover:border-destructive hover:bg-destructive/10 disabled:opacity-60"
                >
                  {busyId === item.id ? "Working..." : "Cancel registration"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}