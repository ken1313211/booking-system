import type { EventItem, PaymentDetails, SiteSettings } from "@/lib/types";

export const defaultPaymentDetails: PaymentDetails = {
  gcashName: "Event Organizer",
  gcashNumber: "09XX XXX XXXX",
  bankName: "Bank name",
  bankAccountName: "Event Organizer",
  bankAccountNumber: "0000 0000 0000",
  notes: "Send the exact amount and upload your receipt after payment."
};

export const defaultSiteSettings: SiteSettings = {
  siteName: "Booking System",
  headline: "Book your event slot with less waiting and clearer proof.",
  intro:
    "Choose an event, pay through the listed GCash or bank account, upload your proof, and receive your QR code after approval.",
  logoUrl: "",
  bannerUrl: "",
  primaryColor: "#10231f",
  accentColor: "#0f9f75"
};

export const sampleEvents: EventItem[] = [
  {
    id: "sample-aurora-nights",
    title: "Aurora Nights Music Fest",
    description:
      "An evening concert experience with reserved attendee QR entry, food stalls, and live local performers.",
    venue: "Cebu City Convention Hall",
    startsAt: "August 24, 2026 - 7:00 PM",
    price: 750,
    capacity: 180,
    status: "published" as const,
    bannerUrl:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80",
    accentColor: "#0f9f75",
    paymentMode: "use_global" as const,
    paymentDetails: defaultPaymentDetails
  },
  {
    id: "sample-founders-summit",
    title: "Founders Summit 2026",
    description:
      "A polished business and networking event for founders, students, freelancers, and community builders.",
    venue: "Makati Innovation Center",
    startsAt: "September 12, 2026 - 9:00 AM",
    price: 1200,
    capacity: 120,
    status: "published" as const,
    bannerUrl:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1400&q=80",
    accentColor: "#31528f",
    paymentMode: "custom" as const,
    paymentDetails: {
      gcashName: "Founders Summit PH",
      gcashNumber: "0917 555 2026",
      bankName: "BPI",
      bankAccountName: "Founders Summit PH",
      bankAccountNumber: "1234 5678 90",
      notes: "Use your full name as the transfer note before uploading your proof."
    }
  }
];
