export type SubfamilyStatus = "active" | "inactive";

export type CheckInRecord = {
  at: string;
  by: string;
  peopleCount: number;
  note: string | null;
  overrideApprovedBy: string | null;
};

/** Panitia-facing sub-family record. Never includes member names or roster. */
export type StaffSubfamilyView = {
  token: string;
  displayName: string;
  familyName: string;
  /** Optional WhatsApp number the panitia can send the invitation to. */
  phone: string | null;
  capacity: number;
  status: SubfamilyStatus;
  checkIn: CheckInRecord | null;
};

export type ValidationStatus = "valid" | "checked_in" | "inactive" | "not_found";

export type ValidationResponse = {
  status: ValidationStatus;
  subfamily?: StaffSubfamilyView;
};

export type OverviewSummary = {
  subfamilies: number;
  capacity: number;
  checkedIn: number;
  peopleCount: number;
  remaining: number;
};

export type RecentCheckIn = {
  displayName: string;
  familyName: string;
  at: string;
  by: string;
  peopleCount: number;
  overridden: boolean;
};

export type PanitiaOverview = {
  summary: OverviewSummary;
  recent: RecentCheckIn[];
  invitations: StaffSubfamilyView[];
};

export type CheckInSuccessResponse = {
  status: "checked_in";
  subfamily: StaffSubfamilyView;
};

export type IntimateEvent = {
  id: string;
  name: string;
  startsAt: string;
  venue: string;
  address: string;
  mapsQuery: string;
};

/** Everything the private guest page is allowed to render for one token. */
export type GuestInvitationView = {
  token: string;
  displayName: string;
  familyName: string;
  capacity: number;
  status: SubfamilyStatus;
  event: IntimateEvent;
};
