import { type FormEvent, useState } from "react";
import {
  type SpeakerItem,
  createConferenceSpeaker,
  deleteConferenceSpeaker,
  updateConferenceSpeaker,
} from "@/lib/conferenceProgram";

type ConferenceSpeakersTabProps = {
  conferenceId: string;
  speakers: SpeakerItem[];
  canManage: boolean;
  onChanged: () => Promise<void>;
  onError: (message: string) => void;
};

export default function ConferenceSpeakersTab({
  conferenceId,
  speakers,
  canManage,
  onChanged,
  onError,
}: ConferenceSpeakersTabProps) {
  const [editingSpeakerId, setEditingSpeakerId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingSpeakerId(null);
    setFirstName("");
    setLastName("");
    setBio("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    if (!firstName.trim() || !lastName.trim()) {
      onError("First name and last name are required.");
      return;
    }

    setSaving(true);
    try {
      const bioValue = bio.trim() ? bio.trim() : null;
      if (editingSpeakerId) {
        await updateConferenceSpeaker(conferenceId, editingSpeakerId, {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          bio: bioValue,
        });
      } else {
        await createConferenceSpeaker(conferenceId, {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          bio: bioValue,
        });
      }
      resetForm();
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not save speaker.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(speakerId: string) {
    onError("");
    try {
      await deleteConferenceSpeaker(conferenceId, speakerId);
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not delete speaker.");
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
              {editingSpeakerId ? "Edit speaker" : "Add speaker"}
            </h3>
            {editingSpeakerId && (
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
              <label className="block text-xs font-semibold">First name *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Last name *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingSpeakerId
                ? "Save speaker"
                : "Add speaker"}
          </button>
        </form>
      )}

      {speakers.length === 0 ? (
        <div className="rounded-[18px] border border-border bg-card p-6 text-sm text-muted-foreground">
          No speakers announced yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {speakers.map((speaker) => (
            <div
              key={speaker.id}
              className="flex flex-col justify-between rounded-[18px] border border-border bg-card p-5"
            >
              <div>
                <h3 className="text-base font-bold">
                  {speaker.firstName} {speaker.lastName}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {speaker.bio || "No bio provided."}
                </p>
              </div>
              {canManage && (
                <div className="mt-4 flex gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSpeakerId(speaker.id);
                      setFirstName(speaker.firstName);
                      setLastName(speaker.lastName);
                      setBio(speaker.bio ?? "");
                    }}
                    className="cursor-pointer rounded-xl border border-border px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(speaker.id)}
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