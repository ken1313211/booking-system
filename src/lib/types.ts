export type UserRole = "attendee" | "admin" | "scanner";

export type BookingStatus =
  | "pending_payment"
  | "pending_review"
  | "approved"
  | "rejected"
  | "checked_in";

export type PaymentMode = "use_global" | "custom";

export type PaymentDetails = {
  gcashName: string;
  gcashNumber: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  notes: string;
};

export type SiteSettings = {
  siteName: string;
  headline: string;
  intro: string;
  logoUrl: string;
  bannerUrl: string;
  primaryColor: string;
  accentColor: string;
};

export type AppUser = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt?: unknown;
};

export type EventItem = {
  id: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  price: number;
  capacity: number;
  status: "draft" | "published" | "archived";
  bannerUrl: string;
  accentColor: string;
  paymentMode: PaymentMode;
  paymentDetails: PaymentDetails;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export type Booking = {
  id: string;
  eventId: string;
  eventTitle: string;
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  status: BookingStatus;
  paymentReference: string;
  paymentProofUrl: string;
  qrToken: string;
  checkedInAt?: unknown;
  checkedInBy?: string;
  approvedAt?: unknown;
  approvedBy?: string;
  rejectedReason?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};
