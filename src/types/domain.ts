export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerTransactionType = 'Booking' | 'Refund' | 'Earning';

export interface Member {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarColor: string;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  category: string;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  description: string;
  createdAt: string;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string;
  endTime: string;
  occupiedByBookingId: string | null;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: string;
  endTime: string;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  refundAmount: number | null;
  retainedForfeitedCredits: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  bookingId: string;
  type: LedgerTransactionType;
  signedAmount: number;
  date: string;
  description: string;
}

export interface Rating {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  mentorId: string;
  score: number;
  comment?: string;
  createdAt: string;
}

export interface AppState {
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  ratings: Rating[];
  selectedMemberId: string;
  nextBookingSeq: number;
  heldCreditsByBooking: Record<string, number>;
}

export type OperationResult<T = Record<string, never>> =
  | ({ ok: true; state: AppState; message: string } & T)
  | { ok: false; error: string };
