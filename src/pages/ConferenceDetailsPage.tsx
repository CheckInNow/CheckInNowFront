import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { isOrganizer } from "@/lib/auth";
import { type ConferenceDetails, getConferenceById } from "@/lib/conferences";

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

export default function ConferenceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const canManage = isOrganizer();

  const [conference, setConference] = useState<ConferenceDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    getConferenceById(id)
      .then((data) => {
        if (cancelled) {
          return;
        }
        setError("");
        setConference(data);
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Could not load conference details.",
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
  }, [id]);

  return (
    <AppShell>
      <div className="mb-6">
        <Link
          to="/"
          className="text-xs font-semibold text-primary hover:underline"
        >
          &larr; Back to conferences
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      ) : loading ? (
        <div className="h-72 animate-pulse rounded-[18px] border border-border bg-card p-6" />
      ) : !conference ? (
        <div className="rounded-[18px] border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-bold">Conference not found</h1>
        </div>
      ) : (
        <article className="overflow-hidden rounded-3xl border border-border bg-card">
          <div
            className="p-7 text-white sm:p-10"
            style={{
              background:
                "linear-gradient(135deg, #5E3FC9 0%, #7956E8 60%, #9B7BF5 100%)",
            }}
          >
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold">
              Attendee limit: {conference.participantLimit}
            </span>
            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              {conference.name}
            </h1>
            <p className="mt-2 text-sm text-white/90">
              {formatDateRange(conference.startDate, conference.endDate)} ·{" "}
              {conference.location}
            </p>
          </div>

          <div className="space-y-6 p-7 sm:p-10">
            <div>
              <h2 className="text-base font-bold text-foreground">About</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {conference.description &&
                conference.description.trim().length > 0
                  ? conference.description
                  : "No description provided for this conference."}
              </p>
            </div>

            {canManage && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary p-4">
                <span className="text-xs font-semibold text-foreground">
                  Organizer actions for this conference:
                </span>
                <div className="flex items-center gap-2.5">
                  <Link
                    to={`/organizer/conferences/${conference.id}/edit`}
                    className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9]"
                  >
                    Edit conference
                  </Link>
                  <Link
                    to="/organizer/conferences"
                    className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
                  >
                    My conferences
                  </Link>
                </div>
              </div>
            )}
          </div>
        </article>
      )}
    </AppShell>
  );
}