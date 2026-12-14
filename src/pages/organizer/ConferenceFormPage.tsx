import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { ApiError } from "@/lib/api";
import { getStoredTokens } from "@/lib/auth";
import {
  createConference,
  getConferenceById,
  updateConference,
} from "@/lib/conferences";

function toDatetimeLocalInput(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const offsetMs = date.getTimezoneOffset() * 60_000;
  const localDate = new Date(date.getTime() - offsetMs);
  return localDate.toISOString().slice(0, 16);
}

function getDefaultStartLocal(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrow.setMinutes(0, 0, 0);
  return toDatetimeLocalInput(tomorrow.toISOString());
}

function getDefaultEndLocal(): string {
  const tomorrowEnd = new Date(
    Date.now() + 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000,
  );
  tomorrowEnd.setMinutes(0, 0, 0);
  return toDatetimeLocalInput(tomorrowEnd.toISOString());
}

export default function ConferenceFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState(getDefaultStartLocal);
  const [endDate, setEndDate] = useState(getDefaultEndLocal);
  const [location, setLocation] = useState("");
  const [participantLimit, setParticipantLimit] = useState("100");

  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getStoredTokens()) {
      navigate("/login", { replace: true });
      return;
    }

    if (!id) {
      return;
    }

    let cancelled = false;

    getConferenceById(id)
      .then((conference) => {
        if (cancelled) {
          return;
        }
        setError("");
        setName(conference.name);
        setDescription(conference.description ?? "");
        setStartDate(toDatetimeLocalInput(conference.startDate));
        setEndDate(toDatetimeLocalInput(conference.endDate));
        setLocation(conference.location);
        setParticipantLimit(String(conference.participantLimit));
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
            : "Failed to load conference details.",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingInitial(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedLocation = location.trim();
    const parsedLimit = Number(participantLimit);

    if (!trimmedName) {
      setError("Conference name is required.");
      return;
    }

    if (!trimmedLocation) {
      setError("Location is required.");
      return;
    }

    if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
      setError("Participant limit must be a whole number of at least 1.");
      return;
    }

    const startIso = new Date(startDate).toISOString();
    const endIso = new Date(endDate).toISOString();

    if (
      Number.isNaN(new Date(startDate).getTime()) ||
      Number.isNaN(new Date(endDate).getTime())
    ) {
      setError("Please provide valid start and end dates.");
      return;
    }

    if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
      setError("End date must be after start date.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        description: description.trim() ? description.trim() : null,
        startDate: startIso,
        endDate: endIso,
        location: trimmedLocation,
        participantLimit: parsedLimit,
      };

      if (isEditMode && id) {
        await updateConference(id, payload);
      } else {
        await createConference(payload);
      }

      navigate("/organizer/conferences", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(
        err instanceof Error ? err.message : "Failed to save conference.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <div className="mb-5">
          <Link
            to="/organizer/conferences"
            className="text-xs font-semibold text-primary hover:underline"
          >
            &larr; Back to my conferences
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {isEditMode ? "Edit conference" : "Create conference"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isEditMode
              ? "Update conference details, schedule or participant limit."
              : "Set up your conference details. You will become the owner of this event."}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
          >
            {error}
          </div>
        )}

        {loadingInitial ? (
          <div className="h-80 animate-pulse rounded-[18px] border border-border bg-card p-6" />
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[18px] border border-border bg-card p-6"
          >
            <div>
              <label className="block text-xs font-semibold text-foreground">
                Conference name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cloud & Architecture Summit"
                className="mt-1.5 w-full rounded-xl border-[1.5px] border-border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Agenda, speakers, tracks or notes for attendees..."
                className="mt-1.5 w-full rounded-xl border-[1.5px] border-border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Start date &amp; time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground">
                  End date &amp; time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Warsaw / Hybrid"
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Participant limit *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  step={1}
                  value={participantLimit}
                  onChange={(e) => setParticipantLimit(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-border bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
              <Link
                to="/organizer/conferences"
                className="inline-flex items-center justify-center rounded-xl border-[1.5px] border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : isEditMode
                    ? "Save changes"
                    : "Create conference"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}