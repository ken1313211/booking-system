"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Protected } from "@/components/protected";
import { CopyField } from "@/components/copy-field";
import { PaymentPanel } from "@/components/payment-panel";
import { useAuth } from "@/context/auth-context";
import {
  createBooking,
  createPaymentReference,
  getEvent,
  getGlobalPaymentSettings,
  submitBookingPaymentProof,
  uploadPaymentProofFile
} from "@/lib/firestore";
import { notifyBookingSubmitted } from "@/lib/notifications";
import type { EventItem, PaymentDetails } from "@/lib/types";
import { defaultPaymentDetails } from "@/lib/defaults";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const eventId = params?.id;
  const router = useRouter();
  const { profile } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [globalPayment, setGlobalPayment] = useState<PaymentDetails>(defaultPaymentDetails);
  const [bookingStarted, setBookingStarted] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [phone, setPhone] = useState("");
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!eventId) return;
    getEvent(eventId).then(setEvent);
    getGlobalPaymentSettings().then(setGlobalPayment);
  }, [eventId]);

  const paymentDetails = useMemo(() => {
    if (!event) return globalPayment;
    return event.paymentMode === "custom" ? event.paymentDetails : globalPayment;
  }, [event, globalPayment]);

  async function startBooking() {
    if (!event || !profile) return;
    setBusy(true);
    setError("");

    try {
      const nextReference = reference || createPaymentReference();
      const nextBookingId = await createBooking({
        eventId: event.id,
        eventTitle: event.title,
        attendeeId: profile.id,
        attendeeName: profile.displayName,
        attendeeEmail: profile.email,
        attendeePhone: "",
        paymentReference: nextReference,
        paymentProofUrl: ""
      });

      setReference(nextReference);
      setBookingId(nextBookingId);
      setBookingStarted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start booking.");
    } finally {
      setBusy(false);
    }
  }

  async function book(eventSubmit: FormEvent) {
    eventSubmit.preventDefault();
    if (!event || !profile) return;
    setBusy(true);
    setError("");

    try {
      let proofUrl = "";
      if (proof) {
        proofUrl = await uploadPaymentProofFile(profile.id, proof);
      }

      if (!bookingId) {
        throw new Error("Booking was not started yet. Please click Book now again.");
      }

      await submitBookingPaymentProof(bookingId, {
        attendeePhone: phone,
        paymentProofUrl: proofUrl
      });
      await notifyBookingSubmitted(profile.email, event.title);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create booking.");
    } finally {
      setBusy(false);
    }
  }

  if (!event) {
    return (
      <section className="section">
        <p className="muted">Loading event...</p>
      </section>
    );
  }

  return (
    <Protected>
      <section className="section">
        <div
          className={`event-image ${event.bannerUrl ? "custom" : ""}`}
          style={{
            minHeight: 300,
            ...(event.bannerUrl ? { backgroundImage: `url(${event.bannerUrl})` } : {})
          }}
        />
        <div className="two-col" style={{ marginTop: 18 }}>
          <div>
            <p className="eyebrow">Event booking</p>
            <h1>{event.title}</h1>
            <p className="lead">{event.description}</p>
            <div className="panel">
              <p>
                <strong>Venue:</strong> {event.venue}
              </p>
              <p>
                <strong>Date/time:</strong> {event.startsAt || "To be announced"}
              </p>
              <p>
                <strong>Price:</strong> PHP {Number(event.price || 0).toLocaleString()}
              </p>
              <Link className="button-secondary" href="/events">
                Back to events
              </Link>
            </div>
          </div>
          <div>
            {!bookingStarted ? (
              <div className="panel booking-start-panel">
                <p className="eyebrow">Start booking</p>
                <h2>Reserve first, then pay</h2>
                <p className="muted">
                  Click Book now to generate your unique payment reference. Use that reference
                  when sending payment and uploading your receipt.
                </p>
                {error && <p className="error">{error}</p>}
                <button className="button" type="button" onClick={startBooking} disabled={busy}>
                  {busy ? "Starting booking..." : "Book now"}
                </button>
              </div>
            ) : (
              <>
                <div className="panel reference-panel">
                  <p className="eyebrow">Your payment reference</p>
                  <h2>{reference}</h2>
                  <p className="muted">
                    Put this reference in your GCash/bank transfer note if possible, then upload
                    your proof below.
                  </p>
                </div>
                <CopyField label="Copy payment reference" value={reference} />
                <PaymentPanel details={paymentDetails} />
                <form className="panel form-grid" onSubmit={book} style={{ marginTop: 14 }}>
                  <label className="field-full">
                    Mobile number
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  </label>
                  <label className="field-full">
                    Payment reference
                    <input value={reference} readOnly required />
                  </label>
                  <label className="field-full">
                    Payment proof
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setProof(e.target.files?.[0] ?? null)}
                      required
                    />
                  </label>
                  {error && <p className="error field-full">{error}</p>}
                  <button className="button field-full" disabled={busy} type="submit">
                    {busy ? "Submitting..." : "Submit booking for review"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </Protected>
  );
}
