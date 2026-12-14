import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { isOrganizer } from "@/lib/auth";
import { type ConferenceSummary, getPublicConferences } from "@/lib/conferences";

const CARD_GRADIENTS = [
  "linear-gradient(135deg, #5E3FC9 0%, #9B7BF5 100%)",
  "linear-gradient(135deg, #3B288C 0%, #7956E8 100%)",
  "linear-gradient(135deg, #4C35B0 0%, #B89CFF 100%)",
];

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

export default function HomePage() {
  const navigate = useNavigate();
  const canManageConferences = isOrganizer();

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [conferences, setConferences] = useState<ConferenceSummary[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getPublicConferences({
      page: 1,
      pageSize: 6,
      search: appliedSearch || undefined,
    })
      .then((res) => {
        if (cancelled) {
          return;
        }
        setError("");
        setConferences(res.items);
        setTotalCount(res.totalCount);
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Could not load conferences.",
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
  }, [appliedSearch]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setAppliedSearch(searchInput.trim());
  }

  return (
    <AppShell>
      <section
        className="rounded-3xl p-7 text-white sm:p-12"
        style={{
          background:
            "linear-gradient(135deg, #5E3FC9 0%, #7956E8 60%, #9B7BF5 100%)",
        }}
      >
        <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-xs">
          Conference &amp; check-in platform
        </span>
        <h1 className="m-0 mt-3 max-w-2xl text-3xl leading-[1.18] font-bold sm:text-[36px]">
          Plan, publish and manage conferences in one place.
        </h1>
        <p className="mt-2.5 max-w-[560px] text-sm font-medium text-white/90">
          Browse events, inspect details and manage conferences with clear
          attendee limits.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 grid grid-cols-1 gap-2 rounded-2xl bg-card p-2.5 text-foreground sm:grid-cols-[1fr_auto]"
        >
          <label className="flex flex-col gap-1 rounded-[10px] border-[1.5px] border-border bg-card px-3 py-1.5 focus-within:border-primary">
            <span className="text-[11px] font-semibold text-muted-foreground">
              Search conferences
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="e.g. Summit, Warsaw, Cloud..."
              className="w-full border-0 bg-transparent text-sm text-foreground outline-none"
            />
          </label>

          <button
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
          >
            Search
          </button>
        </form>

        {canManageConferences && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/organizer/conferences/new"
              className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#3B288C] transition hover:bg-white/90"
            >
              Create a conference
            </Link>
            <Link
              to="/organizer/conferences"
              className="inline-flex items-center justify-center rounded-xl border border-white/35 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              Open organizer workspace
            </Link>
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold">Conferences</h2>
          <p className="text-xs text-muted-foreground">
            {appliedSearch
              ? `Showing results for "${appliedSearch}" (${totalCount})`
              : `${totalCount} conference${totalCount === 1 ? "" : "s"} available`}
          </p>
        </div>

        {appliedSearch && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setLoading(true);
              setError("");
              setAppliedSearch("");
            }}
            className="cursor-pointer rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
          >
            Clear filter
          </button>
        )}
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      ) : loading ? (
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-[18px] border border-border bg-card p-5"
            />
          ))}
        </div>
      ) : conferences.length === 0 ? (
        <div className="mt-4 rounded-[18px] border border-border bg-card p-8 text-center">
          <h3 className="text-base font-semibold">No conferences found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {canManageConferences
              ? "Create the first conference in the organizer workspace."
              : "Check back later for published conferences."}
          </p>
          {canManageConferences && (
            <button
              type="button"
              onClick={() => navigate("/organizer/conferences/new")}
              className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
            >
              Create conference
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
          {conferences.map((conf, index) => (
            <Link
              key={conf.id}
              to={`/conferences/${conf.id}`}
              className="group block overflow-hidden rounded-[18px] border border-border bg-card transition duration-150 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_10px_26px_rgba(94,63,201,0.14)]"
            >
              <div
                className="flex h-[132px] items-end p-4 text-xs font-bold text-white"
                style={{
                  background: CARD_GRADIENTS[index % CARD_GRADIENTS.length],
                }}
              >
                <span className="rounded-full bg-black/25 px-2.5 py-0.5 backdrop-blur-xs">
                  Limit: {conf.participantLimit} attendees
                </span>
              </div>

              <div className="p-5">
                <h3 className="line-clamp-1 text-base font-bold text-foreground transition group-hover:text-primary">
                  {conf.name}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {formatDateRange(conf.startDate, conf.endDate)}
                </p>
                <p className="mt-1 line-clamp-1 text-xs font-semibold text-foreground/80">
                  {conf.location}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {canManageConferences && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-secondary p-5">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Organising a conference?
            </h3>
            <span className="text-sm text-muted-foreground">
              Create your event, edit dates or locations and manage your owned
              conferences.
            </span>
          </div>
          <Link
            to="/organizer/conferences/new"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
          >
            Manage conferences
          </Link>
        </div>
      )}
    </AppShell>
  );
}