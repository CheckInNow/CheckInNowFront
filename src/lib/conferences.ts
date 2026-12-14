import { apiRequest, authorizedApiRequest } from "./api";

export type ConferenceSummary = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  location: string;
  participantLimit: number;
};

export type ConferenceDetails = ConferenceSummary & {
  description: string | null;
};

export type PaginatedResponse<T> = {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type ConferencesQuery = {
  page?: number;
  pageSize?: number;
  status?: "upcoming" | "past";
  search?: string;
};

export type CreateConferenceRequest = {
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  location: string;
  participantLimit: number;
};

export type UpdateConferenceRequest = {
  name: string | null;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  location: string | null;
  participantLimit: number | null;
};

function buildConferencesQueryString(query: ConferencesQuery): string {
  const params = new URLSearchParams();

  if (query.page != null) {
    params.set("Page", String(query.page));
  }
  if (query.pageSize != null) {
    params.set("PageSize", String(query.pageSize));
  }
  if (query.status) {
    params.set("Status", query.status);
  }
  if (query.search && query.search.trim()) {
    params.set("Search", query.search.trim());
  }

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function getPublicConferences(
  query: ConferencesQuery = {},
): Promise<PaginatedResponse<ConferenceSummary>> {
  const qs = buildConferencesQueryString(query);
  return apiRequest<PaginatedResponse<ConferenceSummary>>(`/api/conferences${qs}`);
}

export function getMyConferences(
  query: ConferencesQuery = {},
): Promise<PaginatedResponse<ConferenceSummary>> {
  const qs = buildConferencesQueryString(query);
  return authorizedApiRequest<PaginatedResponse<ConferenceSummary>>(
    `/api/conferences/my${qs}`,
  );
}

export function getConferenceById(id: string): Promise<ConferenceDetails> {
  return apiRequest<ConferenceDetails>(`/api/conferences/${encodeURIComponent(id)}`);
}

export function createConference(
  payload: CreateConferenceRequest,
): Promise<ConferenceDetails> {
  return authorizedApiRequest<ConferenceDetails>("/api/conferences", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateConference(
  id: string,
  payload: UpdateConferenceRequest,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteConference(id: string): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}