import { type FormEvent, useState } from "react";
import {
  type RoomItem,
  createConferenceRoom,
  deleteConferenceRoom,
  updateConferenceRoom,
} from "@/lib/conferenceProgram";

type ConferenceRoomsTabProps = {
  conferenceId: string;
  rooms: RoomItem[];
  canManage: boolean;
  onChanged: () => Promise<void>;
  onError: (message: string) => void;
};

export default function ConferenceRoomsTab({
  conferenceId,
  rooms,
  canManage,
  onChanged,
  onError,
}: ConferenceRoomsTabProps) {
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("50");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingRoomId(null);
    setName("");
    setCapacity("50");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    const parsedCap = Number(capacity);
    if (!name.trim() || !Number.isInteger(parsedCap) || parsedCap < 1) {
      onError("Provide a room name and a capacity of at least 1.");
      return;
    }

    setSaving(true);
    try {
      if (editingRoomId) {
        await updateConferenceRoom(conferenceId, editingRoomId, {
          name: name.trim(),
          capacity: parsedCap,
        });
      } else {
        await createConferenceRoom(conferenceId, {
          name: name.trim(),
          capacity: parsedCap,
        });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not save room.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(roomId: string) {
    onError("");
    try {
      await deleteConferenceRoom(conferenceId, roomId);
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not delete room.");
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
              {editingRoomId ? "Edit room" : "Add room"}
            </h3>
            {editingRoomId && (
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
              <label className="block text-xs font-semibold">Room name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Main Hall A"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Capacity *</label>
              <input
                type="number"
                required
                min={1}
                step={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:opacity-60"
          >
            {saving ? "Saving..." : editingRoomId ? "Save room" : "Add room"}
          </button>
        </form>
      )}

      {rooms.length === 0 ? (
        <div className="rounded-[18px] border border-border bg-card p-6 text-sm text-muted-foreground">
          No rooms configured for this conference yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="flex flex-col justify-between rounded-[18px] border border-border bg-card p-5"
            >
              <div>
                <h3 className="text-base font-bold">{room.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Capacity: {room.capacity} attendees
                </p>
              </div>
              {canManage && (
                <div className="mt-4 flex gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoomId(room.id);
                      setName(room.name);
                      setCapacity(String(room.capacity));
                    }}
                    className="cursor-pointer rounded-xl border border-border px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(room.id)}
                    className="cursor-pointer rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-destructive hover:border-destructive hover:bg-destructive/10"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}