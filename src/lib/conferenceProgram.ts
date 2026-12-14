import { apiRequest, authorizedApiRequest } from "./api";
import type { PaginatedResponse } from "./conferences";

export type RoomItem = {
  id: string;
  name: string;
  capacity: number;
};

export type CreateRoomRequest = {
  name: string;
  capacity: number;
};

export type UpdateRoomRequest = {
  name?: string | null;
  capacity?: number | null;
};

export type SpeakerItem = {
  id: string;
  firstName: string;
  lastName: string;
  bio: string | null;
};

export type CreateSpeakerRequest = {
  firstName: string;
  lastName: string;
  bio: string | null;
};

export type UpdateSpeakerRequest = {
  firstName?: string | null;
  lastName?: string | null;
  bio?: string | null;
};

export type SessionListItem = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  roomId: string;
  roomName: string;
  speakerId: string;
  speakerName: string;
};

export type CreateSessionRequest = {
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  roomId: string;
  speakerId: string;
};

export type UpdateSessionRequest = {
  title?: string | null;
  description?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  roomId?: string | null;
  speakerId?: string | null;
};

export type ConflictingSessionItem = {
  sessionId: string;
  title: string;
  startTime: string;
  endTime: string;
};

export type FavouriteSessionItem = {
  sessionId: string;
  title: string;
  startTime: string;
  endTime: string;
  roomId: string;
  roomName: string;
  speakerId: string;
  speakerName: string;
  conflictingSessions: ConflictingSessionItem[];
};

function enc(value: string): string {
  return encodeURIComponent(value);
}

export function getConferenceRooms(conferenceId: string): Promise<RoomItem[]> {
  return apiRequest<RoomItem[]>(`/api/conferences/${enc(conferenceId)}/rooms`);
}

export function createConferenceRoom(
  conferenceId: string,
  payload: CreateRoomRequest,
): Promise<{ id: string }> {
  return authorizedApiRequest<{ id: string }>(
    `/api/conferences/${enc(conferenceId)}/rooms`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateConferenceRoom(
  conferenceId: string,
  roomId: string,
  payload: UpdateRoomRequest,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/rooms/${enc(roomId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteConferenceRoom(
  conferenceId: string,
  roomId: string,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/rooms/${enc(roomId)}`,
    {
      method: "DELETE",
    },
  );
}

export function getConferenceSpeakers(
  conferenceId: string,
): Promise<SpeakerItem[]> {
  return apiRequest<SpeakerItem[]>(
    `/api/conferences/${enc(conferenceId)}/speakers`,
  );
}

export function createConferenceSpeaker(
  conferenceId: string,
  payload: CreateSpeakerRequest,
): Promise<{ id: string }> {
  return authorizedApiRequest<{ id: string }>(
    `/api/conferences/${enc(conferenceId)}/speakers`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateConferenceSpeaker(
  conferenceId: string,
  speakerId: string,
  payload: UpdateSpeakerRequest,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/speakers/${enc(speakerId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteConferenceSpeaker(
  conferenceId: string,
  speakerId: string,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/speakers/${enc(speakerId)}`,
    {
      method: "DELETE",
    },
  );
}

export function getConferenceSessions(
  conferenceId: string,
  page = 1,
  pageSize = 25,
): Promise<PaginatedResponse<SessionListItem>> {
  const params = new URLSearchParams({
    Page: String(page),
    PageSize: String(pageSize),
  });
  return apiRequest<PaginatedResponse<SessionListItem>>(
    `/api/conferences/${enc(conferenceId)}/sessions?${params.toString()}`,
  );
}

export function createConferenceSession(
  conferenceId: string,
  payload: CreateSessionRequest,
): Promise<{ id: string }> {
  return authorizedApiRequest<{ id: string }>(
    `/api/conferences/${enc(conferenceId)}/sessions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateConferenceSession(
  conferenceId: string,
  sessionId: string,
  payload: UpdateSessionRequest,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/sessions/${enc(sessionId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteConferenceSession(
  conferenceId: string,
  sessionId: string,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/sessions/${enc(sessionId)}`,
    {
      method: "DELETE",
    },
  );
}

export function getConferenceFavouritePlan(
  conferenceId: string,
  page = 1,
  pageSize = 25,
): Promise<PaginatedResponse<FavouriteSessionItem>> {
  const params = new URLSearchParams({
    Page: String(page),
    PageSize: String(pageSize),
  });
  return authorizedApiRequest<PaginatedResponse<FavouriteSessionItem>>(
    `/api/conferences/${enc(conferenceId)}/plan?${params.toString()}`,
  );
}

export function addSessionToFavouritePlan(
  conferenceId: string,
  sessionId: string,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/plan/sessions/${enc(sessionId)}`,
    {
      method: "PUT",
    },
  );
}

export function removeSessionFromFavouritePlan(
  conferenceId: string,
  sessionId: string,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/plan/sessions/${enc(sessionId)}`,
    {
      method: "DELETE",
    },
  );
}