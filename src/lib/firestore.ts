import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { defaultPaymentDetails, defaultSiteSettings, sampleEvents } from "@/lib/defaults";
import type {
  AppUser,
  Booking,
  EventItem,
  PaymentDetails,
  SiteSettings,
  UserRole
} from "@/lib/types";

export function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createPaymentReference() {
  const date = new Date();
  const compactDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("");
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PAY-${compactDate}-${random}`;
}

export async function ensureUserProfile(
  id: string,
  email: string | null,
  displayName: string | null
) {
  const userRef = doc(db, "users", id);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    const profile: Omit<AppUser, "id"> = {
      email: email ?? "",
      displayName: displayName || email?.split("@")[0] || "Attendee",
      role: "attendee",
      createdAt: serverTimestamp()
    };
    await setDoc(userRef, profile);
    return { id, ...profile } as AppUser;
  }

  return { id, ...existing.data() } as AppUser;
}

export async function getUserProfile(id: string) {
  const snapshot = await getDoc(doc(db, "users", id));
  if (!snapshot.exists()) return null;
  return { id, ...snapshot.data() } as AppUser;
}

export async function getAdminCount() {
  const snapshot = await getDocs(
    query(collection(db, "users"), where("role", "==", "admin"), limit(1))
  );
  return snapshot.size;
}

export async function setUserRole(
  id: string,
  role: UserRole,
  profile?: { email?: string; displayName?: string }
) {
  await setDoc(
    doc(db, "users", id),
    {
      role,
      ...(profile?.email ? { email: profile.email } : {}),
      ...(profile?.displayName ? { displayName: profile.displayName } : {})
    },
    { merge: true }
  );
}

export async function getUsers() {
  const snapshot = await getDocs(query(collection(db, "users"), orderBy("email")));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() })) as AppUser[];
}

export async function getSiteSettings() {
  const settingsRef = doc(db, "siteSettings", "main");
  const snapshot = await getDoc(settingsRef);
  if (!snapshot.exists()) {
    await setDoc(settingsRef, defaultSiteSettings);
    return defaultSiteSettings;
  }
  return { ...defaultSiteSettings, ...snapshot.data() } as SiteSettings;
}

export async function saveSiteSettings(settings: SiteSettings) {
  await setDoc(doc(db, "siteSettings", "main"), settings, { merge: true });
}

export async function getGlobalPaymentSettings() {
  const paymentRef = doc(db, "paymentSettings", "global");
  const snapshot = await getDoc(paymentRef);
  if (!snapshot.exists()) {
    await setDoc(paymentRef, defaultPaymentDetails);
    return defaultPaymentDetails;
  }
  return { ...defaultPaymentDetails, ...snapshot.data() } as PaymentDetails;
}

export async function saveGlobalPaymentSettings(settings: PaymentDetails) {
  await setDoc(doc(db, "paymentSettings", "global"), settings, { merge: true });
}

export async function seedSampleEvents() {
  const existing = await getDocs(collection(db, "events"));
  if (!existing.empty) {
    return { created: 0, skipped: existing.size };
  }

  await saveGlobalPaymentSettings({
    gcashName: "Booking System Demo",
    gcashNumber: "0917 123 4567",
    bankName: "BDO",
    bankAccountName: "Booking System Demo",
    bankAccountNumber: "0088 1234 5678",
    notes: "Tap any payment field to copy it. Upload a receipt screenshot after paying."
  });

  await Promise.all(
    sampleEvents.map((event) =>
      setDoc(doc(db, "events", event.id), {
        ...event,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
    )
  );

  return { created: sampleEvents.length, skipped: 0 };
}

export async function getEvents(includeDrafts = false) {
  try {
    const snapshot = await getDocs(query(collection(db, "events"), orderBy("startsAt")));
    const events = snapshot.docs.map((item) => ({ id: item.id, ...item.data() })) as EventItem[];
    const visibleEvents = includeDrafts ? events : events.filter((event) => event.status === "published");
    return visibleEvents.length ? visibleEvents : sampleEvents;
  } catch (error) {
    console.warn("Using sample events because Firestore events could not be loaded", error);
    return sampleEvents;
  }
}

export async function getEvent(id: string) {
  try {
    const snapshot = await getDoc(doc(db, "events", id));
    if (!snapshot.exists()) {
      return sampleEvents.find((event) => event.id === id) ?? null;
    }
    return { id: snapshot.id, ...snapshot.data() } as EventItem;
  } catch (error) {
    console.warn("Using sample event because Firestore event could not be loaded", error);
    return sampleEvents.find((event) => event.id === id) ?? null;
  }
}

export async function saveEvent(event: Partial<EventItem> & { id?: string }) {
  const payload = {
    title: event.title ?? "",
    description: event.description ?? "",
    venue: event.venue ?? "",
    startsAt: event.startsAt ?? "",
    price: Number(event.price ?? 0),
    capacity: Number(event.capacity ?? 0),
    status: event.status ?? "draft",
    bannerUrl: event.bannerUrl ?? "",
    accentColor: event.accentColor ?? "#0f9f75",
    paymentMode: event.paymentMode ?? "use_global",
    paymentDetails: event.paymentDetails ?? defaultPaymentDetails,
    updatedAt: serverTimestamp()
  };

  if (event.id) {
    await setDoc(doc(db, "events", event.id), payload, { merge: true });
    return event.id;
  }

  const added = await addDoc(collection(db, "events"), {
    ...payload,
    createdAt: serverTimestamp()
  });
  return added.id;
}

export async function uploadPublicFile(path: string, file: File) {
  const fileRef = ref(storage, `${path}/${createId("file")}-${file.name}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string) {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      window.setTimeout(() => reject(new Error(message)), timeoutMs);
    })
  ]);
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected proof image."));
    reader.readAsDataURL(file);
  });
}

export async function uploadPaymentProofFile(userId: string, file: File) {
  try {
    return await withTimeout(
      uploadPublicFile(`payment-proofs/${userId}`, file),
      15000,
      "Firebase Storage upload timed out."
    );
  } catch (error) {
    const canInlineImage = file.type.startsWith("image/") && file.size <= 700 * 1024;
    if (canInlineImage) {
      console.warn("Using inline proof fallback because Storage upload failed", error);
      return fileToDataUrl(file);
    }

    throw new Error(
      "Payment proof upload failed. Make sure Firebase Storage is enabled and Storage rules are deployed. For local testing, use an image under 700KB."
    );
  }
}

export async function createBooking(payload: Omit<Booking, "id" | "status" | "qrToken">) {
  const booking = {
    ...payload,
    status: "pending_payment",
    qrToken: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  const created = await addDoc(collection(db, "bookings"), booking);
  return created.id;
}

export async function submitBookingPaymentProof(
  bookingId: string,
  payload: {
    attendeePhone: string;
    paymentProofUrl: string;
  }
) {
  await updateDoc(doc(db, "bookings", bookingId), {
    attendeePhone: payload.attendeePhone,
    paymentProofUrl: payload.paymentProofUrl,
    status: "pending_review",
    updatedAt: serverTimestamp()
  });
}

export async function getBooking(id: string) {
  const snapshot = await getDoc(doc(db, "bookings", id));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() } as Booking;
}

export async function updatePendingBooking(
  bookingId: string,
  payload: {
    attendeePhone: string;
    paymentProofUrl?: string;
  }
) {
  await updateDoc(doc(db, "bookings", bookingId), {
    attendeePhone: payload.attendeePhone,
    ...(payload.paymentProofUrl ? { paymentProofUrl: payload.paymentProofUrl } : {}),
    status: payload.paymentProofUrl ? "pending_review" : "pending_payment",
    updatedAt: serverTimestamp()
  });
}

export async function deletePendingBooking(bookingId: string) {
  await deleteDoc(doc(db, "bookings", bookingId));
}

export async function getBookingsForUser(userId: string) {
  const snapshot = await getDocs(
    query(collection(db, "bookings"), where("attendeeId", "==", userId))
  );
  const bookings = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data()
  })) as Booking[];
  return bookings.sort((a, b) =>
    String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
  );
}

export async function getAllBookings() {
  const snapshot = await getDocs(query(collection(db, "bookings"), orderBy("createdAt", "desc")));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() })) as Booking[];
}

export async function approveBooking(booking: Booking, adminId: string) {
  const qrToken = booking.qrToken || createId(`qr_${booking.id}`);
  await updateDoc(doc(db, "bookings", booking.id), {
    status: "approved",
    qrToken,
    approvedAt: serverTimestamp(),
    approvedBy: adminId,
    updatedAt: serverTimestamp()
  });
}

export async function rejectBooking(bookingId: string, reason: string) {
  await updateDoc(doc(db, "bookings", bookingId), {
    status: "rejected",
    rejectedReason: reason,
    updatedAt: serverTimestamp()
  });
}

export async function getBookingByQrToken(qrToken: string) {
  const snapshot = await getDocs(
    query(collection(db, "bookings"), where("qrToken", "==", qrToken), limit(1))
  );
  if (snapshot.empty) return null;
  const item = snapshot.docs[0];
  return { id: item.id, ...item.data() } as Booking;
}

export async function checkInBooking(booking: Booking, scannerId: string) {
  await updateDoc(doc(db, "bookings", booking.id), {
    status: "checked_in",
    checkedInAt: serverTimestamp(),
    checkedInBy: scannerId,
    updatedAt: serverTimestamp()
  });

  await addDoc(collection(db, "scanLogs"), {
    bookingId: booking.id,
    eventId: booking.eventId,
    scannerId,
    result: "checked_in",
    createdAt: serverTimestamp()
  });
}
