"use client";

import { useEffect, useState } from "react";
import { CmsFrame } from "@/components/cms-frame";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/context/auth-context";
import { approveBooking, getAllBookings, rejectBooking } from "@/lib/firestore";
import { notifyBookingApproved } from "@/lib/notifications";
import type { Booking } from "@/lib/types";

export default function CmsBookingsPage() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reason, setReason] = useState("Payment proof could not be verified.");
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      setBookings(await getAllBookings());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load bookings.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(booking: Booking) {
    if (!profile) return;
    await approveBooking(booking, profile.id);
    await notifyBookingApproved(booking.attendeeEmail, booking.eventTitle);
    await load();
  }

  async function reject(id: string) {
    await rejectBooking(id, reason);
    await load();
  }

  return (
    <CmsFrame>
      <p className="eyebrow">Bookings</p>
      <h1>Payment review</h1>
      <label className="field" style={{ marginBottom: 14 }}>
        Default rejection reason
        <input value={reason} onChange={(e) => setReason(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="table-list">
        {bookings.map((booking) => (
          <div className="list-item" key={booking.id}>
            <div>
              <StatusBadge status={booking.status} />
              <h3>{booking.eventTitle}</h3>
              <p className="muted">
                {booking.attendeeName} | {booking.attendeeEmail} | Ref:{" "}
                {booking.paymentReference || "None"}
              </p>
              {booking.paymentProofUrl ? (
                <a className="button-secondary button-small" href={booking.paymentProofUrl} target="_blank">
                  View payment proof
                </a>
              ) : (
                <p className="muted">No proof uploaded.</p>
              )}
            </div>
            <div className="actions">
              <button className="button" onClick={() => approve(booking)} disabled={booking.status === "approved"}>
                Approve / release QR
              </button>
              <button className="button-danger" onClick={() => reject(booking.id)}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
      {!error && !bookings.length && (
        <div className="panel">
          <h2>No bookings yet</h2>
          <p className="muted">
            A booking will appear here immediately after an attendee clicks Book now.
          </p>
        </div>
      )}
    </CmsFrame>
  );
}
