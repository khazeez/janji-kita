export type RsvpStatus = 'PENDING' | 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE';

export interface Guest {
  guestId: string;
  invitationId: string;
  guestCode: string;
  guestName: string;
  phone: string | null;
  guestGroup: string | null;
  maxPax: number;
  /** Acara yang tampil di undangan tamu ini; null = semua */
  eventIds: string[] | null;
  rsvpStatus: RsvpStatus;
  rsvpPax: number | null;
  rsvpAt: string | null;
  sentAt: string | null;
  checkedInAt: string | null;
  checkedInPax: number | null;
  isWalkIn: boolean;
  createdAt: string;
}

/** Data yang boleh dilihat penerima tamu: tanpa nomor telepon */
export type CheckinGuest = Pick<
  Guest,
  | 'guestId' | 'guestCode' | 'guestName' | 'guestGroup' | 'maxPax'
  | 'rsvpStatus' | 'rsvpPax' | 'checkedInAt' | 'checkedInPax' | 'isWalkIn'
>;
