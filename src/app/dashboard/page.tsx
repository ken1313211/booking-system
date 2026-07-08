"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Protected } from "@/components/protected";
import { QrCard } from "@/components/qr-card";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/context/auth-context";
import { getBookingsForUser } from "@/lib/firestore";
import type { Booking } from "@/lib/types";

export default function DashboardPage() {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!profile) return;
    getBookingsForUser(profile.id).then(setBookings);
  }, [profile]);

  return (
    <Protected>
      <section className="section">
        <p className="eyebrow">Dashboard</p>
        <h1>My bookings</h1>
        <p className="lead">Track approval status and access released QR codes.</p>

        <div className="table-list">
          {bookings.map((booking) => (
            <div className="list-item" key={booking.id}>
              <div>
                <StatusBadge status={booking.status} />
                <h3>{booking.eventTitle}</h3>
                <p className="muted">
                  Reference: {booking.paymentReference || "None"} | Phone: {booking.attendeePhone}
                </p>
                {booking.rejectedReason && <p className="error">{booking.rejectedReason}</p>}
              </div>
              {booking.qrToken && ["approved", "checked_in"].includes(booking.status) ? (
                <QrCard value={booking.qrToken} />
              ) : (
                <div>
                  <p className="muted">
                    {booking.status === "pending_payment"
                      ? "Payment proof still needs to be uploaded from the event page."
                      : "QR code appears after admin approval."}
                  </p>
                  <p>
                    <strong>Payment reference:</strong> {booking.paymentReference}
                  </p>
                  <Link className="button-secondary button-small" href={`/dashboard/bookings/${booking.id}`}>
                    View details
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        {!bookings.length && (
          <div className="panel">
            <h2>No bookings yet</h2>
            <p className="muted">Choose an event to begin.</p>
            <Link className="button" href="/events">
              Browse events
            </Link>
          </div>
        )}
      </section>
    </Protected>
  );
}
