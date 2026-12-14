import type { FavouriteSessionItem } from "@/lib/conferenceProgram";
import { formatDateRange } from "@/lib/dateFormat";

type ConferencePlanTabProps = {
  isAuthenticated: boolean;
  planMessage: string;
  favouriteSessions: FavouriteSessionItem[];
  onRemoveFromPlan: (sessionId: string) => Promise<void>;
};

export default function ConferencePlanTab({
  isAuthenticated,
  planMessage,
  favouriteSessions,
  onRemoveFromPlan,
}: ConferencePlanTabProps) {
  if (!isAuthenticated) {
    return (
      <div className="rounded-[18px] border border-border bg-card p-6 text-sm text-muted-foreground">
        Sign in to build and view your personal conference plan.
      </div>
    );
  }

  if (planMessage) {
    return (
      <div className="rounded-[18px] border border-border bg-card p-6 text-sm text-muted-foreground">
        {planMessage}
      </div>
    );
  }

  if (favouriteSessions.length === 0) {
    return (
      <div className="rounded-[18px] border border-border bg-card p-6 text-sm text-muted-foreground">
        Your plan for this conference is empty. Add sessions from the Sessions tab.
      </div>
    );
  }

  return (
    <section className="space-y-3">
      {favouriteSessions.map((item) => {
        const conflicts = Array.isArray(item.conflictingSessions)
          ? item.conflictingSessions
          : [];

        return (
          <div
            key={item.sessionId}
            className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-border bg-card p-5"
          >
            <div>
              <p className="text-xs font-semibold text-primary">
                {formatDateRange(item.startTime, item.endTime)}
              </p>
              <h3 className="mt-1 text-base font-bold">{item.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Speaker: {item.speakerName} · Room: {item.roomName}
              </p>
              {conflicts.length > 0 && (
                <p className="mt-2 text-xs font-semibold text-destructive">
                  Time overlap with: {conflicts.map((c) => c.title).join(", ")}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onRemoveFromPlan(item.sessionId)}
              className="cursor-pointer rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-destructive hover:border-destructive hover:bg-destructive/10"
            >
              Remove from plan
            </button>
          </div>
        );
      })}
    </section>
  );
}