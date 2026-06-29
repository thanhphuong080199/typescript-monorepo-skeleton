// Transport DTOs for the applications domain.

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'REVIEWING'
  | 'REJECTED'
  | 'ACCEPTED';

/** Payload for the `applications.create` request-reply message. */
export interface CreateApplicationInput {
  jobListingId: string;
  jobTitle: string;
  candidateName: string;
  candidateEmail: string;
  coverLetter?: string;
  resumeUrl?: string;
}

export interface ApplicationDto {
  id: string;
  jobListingId: string;
  jobTitle: string;
  candidateName: string;
  candidateEmail: string;
  status: ApplicationStatus;
  createdAt: string; // ISO timestamp
}

/** Payload of the `application.submitted` event (applications-service → consumers). */
export interface ApplicationSubmittedEvent {
  applicationId: string;
  jobListingId: string;
  jobTitle: string;
  candidateName: string;
  candidateEmail: string;
  submittedAt: string; // ISO timestamp
}
