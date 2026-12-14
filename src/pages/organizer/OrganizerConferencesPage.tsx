import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { ApiError } from "@/lib/api";
import { getStoredTokens } from "@/lib/auth";
import {
  type ConferenceSummary,
  deleteConference,
  getMyConferences,
} from "@/lib/conferences";

function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const dateFmt = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (dateFmt.format(start) === dateFmt.format(end)) {
    return `${dateFmt.format(start)} · ${timeFmt.format(start)} – ${timeFmt.format(end)}`;
  }

  return `${dateFmt.format(start)}, ${timeFmt.format(start)} – ${dateFmt.format(end)}, ${timeFmt.format(end)}`;
}

export default function OrganizerConferencesPage() {
  const navigate = useNavigate();
  const [referenceTime] = useState<number>(() => new Date().getTime());

  const [items, setItems] = useState<ConferenceSummary[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refreshConferences = useCallback(async () => {
    if (!getStoredTokens()) {
      navigate("/login", { replace: true });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getMyConferences({
        page,
        pageSize: 9,
        search: appliedSearch || undefined,
      });

      setItems(response.items);
      setTotalPages(Math.max(1, response.totalPages));
      setTotalCount(response.totalCount);
      setHasNextPage(response.hasNextPage);
      setHasPreviousPage(response.hasPreviousPage);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your conferences.",
      );
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, navigate, page]);

  useEffect(() => {
    if (!getStoredTokens()) {
      navigate("/login", { replace: true });
      return;
    }

    let cancelled = false;

    getMyConferences({
      page,
      pageSize: 9,
      search: appliedSearch || undefined,
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        setError("");
        setItems(response.items);
        setTotalPages(Math.max(1, response.totalPages));
        setTotalCount(response.totalCount);
        setHasNextPage(response.hasNextPage);
        setHasPreviousPage(response.hasPreviousPage);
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
            : "Failed to load your conferences.",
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
  }, [appliedSearch, navigate, page]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  async function handleDelete(conference: ConferenceSummary) {
    const confirmed = window.confirm(
      `Delete "${conference.name}"? This action cannot be undone.`,
    );
    if (!confirmed) {
      return;
    }

    setDeletingId(conference.id);
    setError("");
    try {
      await deleteConference(conference.id);
      await refreshConferences();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete conference.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
            Organizer workspace
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            My conferences
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, update and manage events you own ({totalCount} total).
          </p>
        </div>

        <Link
          to="/organizer/conferences/new"
          className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
        >
          + Create conference
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
        <span className="text-xs font-semibold text-muted-foreground">
          Showing owned conferences
        </span>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full flex-1 items-center gap-2 sm:w-auto sm:max-w-sm"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or location..."
            className="w-full rounded-xl border-[1.5px] border-border bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:opacity-90"
          >
            Search
          </button>
        </form>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="h-48 animate-pulse rounded-[18px] border border-border bg-card p-5"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-[18px] border border-border bg-card p-10 text-center">
          <h2 className="text-lg font-semibold">No conferences found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {appliedSearch
              ? "Try clearing your search query."
              : "Publish your first conference to start configuring rooms, speakers and tickets."}
          </p>
          <Link
            to="/organizer/conferences/new"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
          >
            Create your first conference
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {items.map((conf) => {
              const isPast = new Date(conf.endDate).getTime() < referenceTime;
              return (
                <article
                  key={conf.id}
                  className="flex flex-col justify-between rounded-[18px] border border-border bg-card p-5 transition duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(94,63,201,0.14)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isPast
                            ? "bg-muted text-muted-foreground"
                            : "bg-secondary text-primary"
                        }`}
                      >
                        {isPast ? "Past" : "Upcoming"}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        Limit: {conf.participantLimit}
                      </span>
                    </div>

                    <h2 className="mt-3 line-clamp-2 text-base font-bold text-foreground">
                      {conf.name}
                    </h2>

                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {formatDateRange(conf.startDate, conf.endDate)}
                    </p>
                    <p className="mt-1 text-xs font-medium text-foreground/80">
                      {conf.location}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                    <Link
                      to={`/organizer/conferences/${conf.id}/edit`}
                      className="inline-flex flex-1 items-center justify-center rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
                    >
                      Edit details
                    </Link>
                    <button
                      type="button"
                      disabled={deletingId === conf.id}
                      onClick={() => handleDelete(conf)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-border px-3 py-2 text-xs font-semibold text-destructive transition hover:border-destructive hover:bg-destructive/10 disabled:opacity-60"
                    >
                      {deletingId === conf.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-xs">
              <span className="text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!hasPreviousPage}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="cursor-pointer rounded-xl border border-border px-3 py-1.5 font-semibold transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!hasNextPage}
                  onClick={() => {
                    setLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="cursor-pointer rounded-xl border border-border px-3 py-1.5 font-semibold transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}