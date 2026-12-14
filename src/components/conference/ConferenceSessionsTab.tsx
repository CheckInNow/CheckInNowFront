import { type FormEvent, useState } from "react";
import {
  type RoomItem,
  type SessionListItem,
  type SpeakerItem,
  createConferenceSession,
  deleteConferenceSession,
  updateConferenceSession,
} from "@/lib/conferenceProgram";
import { formatDateRange, toDatetimeLocalValue } from "@/lib/dateFormat";

type ConferenceSessionsTabProps = {
  conferenceId: string;
  conferenceStartDate: string;
  sessions: SessionListItem[];
  rooms: RoomItem[];
  speakers: SpeakerItem[];
  favouriteIds: Set<string>;
  canManage: boolean;
  isAuthenticated: boolean;
  onToggleFavourite: (sessionId: string) => Promise<void>;
  onChanged: () => Promise<void>;
  onError: (message: string) => void;
};

export default function ConferenceSessionsTab({
  conferenceId,
  conferenceStartDate,
  sessions,
  rooms,
  speakers,
  favouriteIds,
  canManage,
  isAuthenticated,
  onToggleFavourite,
  onChanged,
  onError,
}: ConferenceSessionsTabProps) {
  const defaultStart = toDatetimeLocalValue(conferenceStartDate);
  const defaultEnd = toDatetimeLocalValue(
    new Date(new Date(conferenceStartDate).getTime() + 60 * 60 * 1000).toISOString(),
  );

  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState(defaultStart);
  const [endTime, setEndTime] = useState(defaultEnd);
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? "");
  const [speakerId, setSpeakerId] = useState(speakers[0]?.id ?? "");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingSessionId(null);
    setTitle("");
    setDescription("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    const activeRoomId = roomId || rooms[0]?.id || "";
    const activeSpeakerId = speakerId || speakers[0]?.id || "";

    if (!title.trim() || !activeRoomId || !activeSpeakerId) {
      onError("Title, room and speaker are required.");
      return;
    }

    const startIso = new Date(startTime).toISOString();
    const endIso = new Date(endTime).toISOString();
    if (
      Number.isNaN(new Date(startTime).getTime()) ||
      Number.isNaN(new Date(endTime).getTime()) ||
      new Date(endIso).getTime() <= new Date(startIso).getTime()
    ) {
      onError("Provide valid start and end times (end after start).");
      return;
    }

    setSaving(true);
    try {
      const descValue = description.trim() ? description.trim() : null;
      if (editingSessionId) {
        await updateConferenceSession(conferenceId, editingSessionId, {
          title: title.trim(),
          description: descValue,
          startTime: startIso,
          endTime: endIso,
          roomId: activeRoomId,
          speakerId: activeSpeakerId,
        });
      } else {
        await createConferenceSession(conferenceId, {
          title: title.trim(),
          description: descValue,
          startTime: startIso,
          endTime: endIso,
          roomId: activeRoomId,
          speakerId: activeSpeakerId,
        });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not save session.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(sessionId: string) {
    onError("");
    try {
      await deleteConferenceSession(conferenceId, sessionId);
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not delete session.");
    }
  }

  return (
    <section className="space-y-5">
      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[18px] border border-border bg-card p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold">
              {editingSessionId ? "Edit session" : "Add session"}
            </h3>
            {editingSessionId && (
              <button
                type="button"
                onClick={resetForm}
                className="cursor-pointer text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern Distributed Systems"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional session summary"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Start time *</label>
              <input
                type="datetime-local"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">End time *</label>
              <input
                type="datetime-local"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Room *</label>
              <select
                required
                value={roomId || rooms[0]?.id || ""}
                onChange={(e) => setRoomId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">Select room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name} (cap. {room.capacity})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Speaker *</label>
              <select
                required
                value={speakerId || speakers[0]?.id || ""}
                onChange={(e) => setSpeakerId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">Select speaker</option>
                {speakers.map((speaker) => (
                  <option key={speaker.id} value={speaker.id}>
                    {speaker.firstName} {speaker.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingSessionId
                ? "Save session"
                : "Add session"}
          </button>
        </form>
      )}

      {sessions.length === 0 ? (
        <div className="rounded-[18px] border border-border bg-card p-6 text-sm text-muted-foreground">
          No sessions scheduled yet for this conference.
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const isSaved = favouriteIds.has(session.id);
            return (
              <div
                key={session.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-border bg-card p-5"
              >
                <div>
                  <p className="text-xs font-semibold text-primary">
                    {formatDateRange(session.startTime, session.endTime)}
                  </p>
                  <h3 className="mt-1 text-base font-bold">{session.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Speaker: {session.speakerName} · Room: {session.roomName}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(session.id)}
                      className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        isSaved
                          ? "bg-secondary text-primary"
                          : "border border-border bg-background hover:border-primary hover:text-primary"
                      }`}
                    >
                      {isSaved ? "In my plan ✓" : "+ Add to plan"}
                    </button>
                  )}
                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSessionId(session.id);
                          setTitle(session.title);
                          setStartTime(toDatetimeLocalValue(session.startTime));
                          setEndTime(toDatetimeLocalValue(session.endTime));
                          setRoomId(session.roomId);
                          setSpeakerId(session.speakerId);
                        }}
                        className="cursor-pointer rounded-xl border border-border px-3 py-2 text-xs font-semibold hover:border-primary hover:text-primary"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(session.id)}
                        className="cursor-pointer rounded-xl border border-border px-3 py-2 text-xs font-semibold text-destructive hover:border-destructive hover:bg-destructive/10"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}