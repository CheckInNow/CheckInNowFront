import { authorizedApiRequest } from "./api";
import type { PaginatedResponse } from "./conferences";

export type CreateRegistrationResponse = {
  id: string;
  conferenceId: string;
  userId: string;
  createdAt: string;
};

export type MyRegistrationItem = {
  id: string;
  conferenceId: string;
  conferenceName: string;
  startDate: string;
  endDate: string;
  location: string;
  createdAt: string;
};

export type RegistrationTicketResponse = {
  conferenceId: string;
  conferenceName: string;
  ticketCode: string;
};

function enc(value: string): string {
  return encodeURIComponent(value);
}

export function registerForConference(
  conferenceId: string,
): Promise<CreateRegistrationResponse> {
  return authorizedApiRequest<CreateRegistrationResponse>(
    `/api/conferences/${enc(conferenceId)}/registrations`,
    {
      method: "POST",
    },
  );
}

export function getMyRegistrations(
  page = 1,
  pageSize = 20,
): Promise<PaginatedResponse<MyRegistrationItem>> {
  const params = new URLSearchParams({
    Page: String(page),
    PageSize: String(pageSize),
  });
  return authorizedApiRequest<PaginatedResponse<MyRegistrationItem>>(
    `/api/registrations/my?${params.toString()}`,
  );
}

export function cancelRegistration(
  conferenceId: string,
  registrationId: string,
): Promise<void> {
  return authorizedApiRequest<void>(
    `/api/conferences/${enc(conferenceId)}/registrations/${enc(registrationId)}`,
    {
      method: "DELETE",
    },
  );
}

export function getRegistrationTicket(
  conferenceId: string,
  registrationId: string,
): Promise<RegistrationTicketResponse> {
  return authorizedApiRequest<RegistrationTicketResponse>(
    `/api/conferences/${enc(conferenceId)}/registrations/${enc(registrationId)}/ticket`,
  );
}