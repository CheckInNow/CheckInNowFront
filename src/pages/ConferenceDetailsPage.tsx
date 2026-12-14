import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppShell from "@/components/AppShell";
import ConferencePlanTab from "@/components/conference/ConferencePlanTab";
import ConferenceRoomsTab from "@/components/conference/ConferenceRoomsTab";
import ConferenceSessionsTab from "@/components/conference/ConferenceSessionsTab";
import ConferenceSpeakersTab from "@/components/conference/ConferenceSpeakersTab";
import { getStoredTokens, isOrganizer } from "@/lib/auth";
import {
  type FavouriteSessionItem,
  type RoomItem,
  type SessionListItem,
  type SpeakerItem,
  addSessionToFavouritePlan,
  getConferenceFavouritePlan,
  getConferenceRooms,
  getConferenceSessions,
  getConferenceSpeakers,
  removeSessionFromFavouritePlan,
} from "@/lib/conferenceProgram";
import { type ConferenceDetails, getConferenceById } from "@/lib/conferences";
import { formatDateRange } from "@/lib/dateFormat";
import {
  type MyRegistrationItem,
  cancelRegistration,
  getMyRegistrations,
  registerForConference,
} from "@/lib/registrations";

type ActiveTab = "sessions" | "plan" | "speakers" | "rooms";

export default function ConferenceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const canManage = isOrganizer();
  const isAuthenticated = Boolean(getStoredTokens());

  const [conference, setConference] = useState<ConferenceDetails | null>(null);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [speakers, setSpeakers] = useState<SpeakerItem[]>([]);
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [myRegistration, setMyRegistration] =
    useState<MyRegistrationItem | null>(null);
  const [favouriteSessions, setFavouriteSessions] = useState<
    FavouriteSessionItem[]
  >([]);
  const [planMessage, setPlanMessage] = useState("");

  const [activeTab, setActiveTab] = useState<ActiveTab>("sessions");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [registrationBusy, setRegistrationBusy] = useState(false);

  const loadRegistrationAndPlan = useCallback(
    async (conferenceId: string) => {
      if (!getStoredTokens()) {
        setMyRegistration(null);
        setFavouriteSessions([]);
        setPlanMessage("");
        return;
      }

      try {
        const myRegs = await getMyRegistrations(1, 50);
        const found =
          myRegs.items.find((r) => r.conferenceId === conferenceId) ?? null;
        setMyRegistration(found);

        if (!found) {
          setFavouriteSessions([]);
          setPlanMessage(
            "Register for this conference to build your personal plan.",
          );
          return;
        }

        const plan = await getConferenceFavouritePlan(conferenceId, 1, 50);
        setFavouriteSessions(plan.items);
        setPlanMessage("");
      } catch {
        setFavouriteSessions([]);
        setPlanMessage(
          "Register for this conference to view and manage your personal plan.",
        );
      }
    },
    [],
  );

  const refreshProgramData = useCallback(
    async (conferenceId: string) => {
      const [roomsRes, speakersRes, sessionsRes] = await Promise.all([
        getConferenceRooms(conferenceId),
        getConferenceSpeakers(conferenceId),
        getConferenceSessions(conferenceId, 1, 50),
      ]);
      setRooms(roomsRes);
      setSpeakers(speakersRes);
      setSessions(sessionsRes.items);
      await loadRegistrationAndPlan(conferenceId);
    },
    [loadRegistrationAndPlan],
  );

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    Promise.all([
      getConferenceById(id),
      getConferenceRooms(id),
      getConferenceSpeakers(id),
      getConferenceSessions(id, 1, 50),
    ])
      .then(async ([confData, roomsData, speakersData, sessionsData]) => {
        if (cancelled) {
          return;
        }
        setError("");
        setConference(confData);
        setRooms(roomsData);
        setSpeakers(speakersData);
        setSessions(sessionsData.items);
        await loadRegistrationAndPlan(id);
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
  }, [id, loadRegistrationAndPlan]);

  const favouriteIds = useMemo(
    () => new Set(favouriteSessions.map((item) => item.sessionId)),
    [favouriteSessions],
  );

  async function handleRegister() {
    if (!id) {
      return;
    }
    setActionError("");
    setRegistrationBusy(true);
    try {
      await registerForConference(id);
      await loadRegistrationAndPlan(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not register for conference.",
      );
    } finally {
      setRegistrationBusy(false);
    }
  }

  async function handleCancelRegistration() {
    if (!id || !myRegistration) {
      return;
    }
    setActionError("");
    setRegistrationBusy(true);
    try {
      await cancelRegistration(id, myRegistration.id);
      await loadRegistrationAndPlan(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not cancel registration.",
      );
    } finally {
      setRegistrationBusy(false);
    }
  }

  async function handleToggleFavourite(sessionId: string) {
    if (!id) {
      return;
    }
    setActionError("");
    try {
      if (favouriteIds.has(sessionId)) {
        await removeSessionFromFavouritePlan(id, sessionId);
      } else {
        await addSessionToFavouritePlan(id, sessionId);
      }
      await loadRegistrationAndPlan(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update favourite plan.",
      );
    }
  }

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
        <div className="space-y-6">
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
                  {conference.description?.trim()
                    ? conference.description
                    : "No description provided for this conference."}
                </p>
              </div>

              {isAuthenticated && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background p-4">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      {myRegistration
                        ? "You are registered for this conference."
                        : "Want to attend and build your personal plan?"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {myRegistration
                        ? "You can view your ticket in My registrations or add sessions to My plan."
                        : "Requires a confirmed email address and an open spot before the start time."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {myRegistration ? (
                      <>
                        <Link
                          to="/my-registrations"
                          className="inline-flex items-center justify-center rounded-xl bg-secondary px-4 py-2 text-xs font-semibold text-primary transition hover:opacity-90"
                        >
                          My registrations
                        </Link>
                        <button
                          type="button"
                          disabled={registrationBusy}
                          onClick={handleCancelRegistration}
                          className="cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-semibold text-destructive transition hover:border-destructive hover:bg-destructive/10 disabled:opacity-60"
                        >
                          Cancel registration
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={registrationBusy}
                        onClick={handleRegister}
                        className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:opacity-60"
                      >
                        {registrationBusy
                          ? "Registering..."
                          : "Register for conference"}
                      </button>
                    )}
                  </div>
                </div>
              )}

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

          <div className="flex flex-wrap gap-2 border-b border-border pb-3">
            {(
              [
                ["sessions", `Sessions (${sessions.length})`],
                ["plan", `My plan (${favouriteSessions.length})`],
                ["speakers", `Speakers (${speakers.length})`],
                ["rooms", `Rooms (${rooms.length})`],
              ] as const
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === tabKey
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-foreground hover:border-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {actionError && (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
            >
              {actionError}
            </div>
          )}

          {activeTab === "sessions" && (
            <ConferenceSessionsTab
              conferenceId={conference.id}
              conferenceStartDate={conference.startDate}
              sessions={sessions}
              rooms={rooms}
              speakers={speakers}
              favouriteIds={favouriteIds}
              canManage={canManage}
              isAuthenticated={isAuthenticated && Boolean(myRegistration)}
              onToggleFavourite={handleToggleFavourite}
              onChanged={() => refreshProgramData(conference.id)}
              onError={setActionError}
            />
          )}

          {activeTab === "plan" && (
            <ConferencePlanTab
              isAuthenticated={isAuthenticated}
              planMessage={planMessage}
              favouriteSessions={favouriteSessions}
              onRemoveFromPlan={handleToggleFavourite}
            />
          )}

          {activeTab === "speakers" && (
            <ConferenceSpeakersTab
              conferenceId={conference.id}
              speakers={speakers}
              canManage={canManage}
              onChanged={() => refreshProgramData(conference.id)}
              onError={setActionError}
            />
          )}

          {activeTab === "rooms" && (
            <ConferenceRoomsTab
              conferenceId={conference.id}
              rooms={rooms}
              canManage={canManage}
              onChanged={() => refreshProgramData(conference.id)}
              onError={setActionError}
            />
          )}
        </div>
      )}
    </AppShell>
  );
}