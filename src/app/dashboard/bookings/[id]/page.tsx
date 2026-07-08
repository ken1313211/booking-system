"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { CopyField } from "@/components/copy-field";
import { Protected } from "@/components/protected";
import { QrCard } from "@/components/qr-card";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/context/auth-context";
import {
  deletePendingBooking,
  getBooking,
  updatePendingBooking,
  uploadPaymentProofFile
} from "@/lib/firestore";
import type { Booking } from "@/lib/types";

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id;
  const router = useRouter();
  const { profile } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [phone, setPhone] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canEdit =
    booking?.status === "pending_payment" || booking?.status === "pending_review";

  useEffect(() => {
    if (!bookingId) return;
    getBooking(bookingId).then((nextBooking) => {
      setBooking(nextBooking);
      setPhone(nextBooking?.attendeePhone ?? "");
    });
  }, [bookingId]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!booking || !profile || !canEdit) return;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      let proofUrl = booking.paymentProofUrl;
      if (proof) {
        proofUrl = await uploadPaymentProofFile(profile.id, proof);
      }
      await updatePendingBooking(booking.id, {
        attendeePhone: phone,
        paymentProofUrl: proofUrl
      });
      const updated = await getBooking(booking.id);
      setBooking(updated);
      setMessage("Booking details updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update booking.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!booking || !canEdit) return;
    const confirmed = window.confirm("Delete this pending booking?");
    if (!confirmed) return;
    setBusy(true);
    setError("");

    try {
      await deletePendingBooking(booking.id);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete booking.");
      setBusy(false);
    }
  }

  if (!booking) {
    return (
      <Protected>
        <section className="section narrow">
          <p className="muted">Loading booking...</p>
        </section>
      </Protected>
    );
  }

  return (
    <Protected>
      <section className="section narrow">
        <Link className="button-secondary button-small" href="/dashboard">
          Back to dashboard
        </Link>
        <p className="eyebrow" style={{ marginTop: 18 }}>
          Booking details
        </p>
        <h1>{booking.eventTitle}</h1>
        <div className="panel booking-detail-panel">
          <StatusBadge status={booking.status} />
          <CopyField label="Payment reference" value={booking.paymentReference} />
          <p>
            <strong>Name:</strong> {booking.attendeeName}
          </p>
          <p>
            <strong>Email:</strong> {booking.attendeeEmail}
          </p>
          <p>
            <strong>Phone:</strong> {booking.attendeePhone || "Not added yet"}
          </p>
          {booking.paymentProofUrl ? (
            <a className="button-secondary button-small" href={booking.paymentProofUrl} target="_blank">
              View uploaded proof
            </a>
          ) : (
            <p className="muted">No payment proof uploaded yet.</p>
          )}
          {booking.rejectedReason && <p className="error">{booking.rejectedReason}</p>}
        </div>

        {booking.qrToken && ["approved", "checked_in"].includes(booking.status) && (
          <div style={{ marginTop: 14 }}>
            <QrCard value={booking.qrToken} />
          </div>
        )}

        {canEdit ? (
          <form className="panel form-grid" onSubmit={save} style={{ marginTop: 14 }}>
            <label className="field-full">
              Mobile number
              <input value={phone} onChange={(event) => setPhone(event.target.value)} required />
            </label>
            <label className="field-full">
              Replace or upload payment proof
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(event) => setProof(event.target.files?.[0] ?? null)}
              />
            </label>
            {error && <p className="error field-full">{error}</p>}
            {message && <p className="notice field-full">{message}</p>}
            <div className="field-full actions">
              <button className="button" disabled={busy} type="submit">
                {busy ? "Saving..." : "Save changes"}
              </button>
              <button className="button-danger" disabled={busy} type="button" onClick={remove}>
                Delete pending booking
              </button>
            </div>
          </form>
        ) : (
          <div className="panel" style={{ marginTop: 14 }}>
            <p className="muted">
              This booking can no longer be edited because it has already been approved,
              rejected, or checked in.
            </p>
          </div>
        )}
      </section>
    </Protected>
  );
}
