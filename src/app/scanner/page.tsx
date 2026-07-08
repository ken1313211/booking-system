"use client";

import { CheckCircle2, Search } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Protected } from "@/components/protected";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/context/auth-context";
import { checkInBooking, getBookingByQrToken } from "@/lib/firestore";
import type { Booking } from "@/lib/types";

export default function ScannerPage() {
  const { profile } = useAuth();
  const [token, setToken] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    return () => {
      scannerRef.current?.clear().catch(() => null);
    };
  }, []);

  async function lookup(nextToken = token) {
    setError("");
    setMessage("");
    const cleanToken = nextToken.trim();
    if (!cleanToken) return;
    const result = await getBookingByQrToken(cleanToken);
    if (!result) {
      setBooking(null);
      setError("No booking found for this QR code.");
      return;
    }
    setBooking(result);
  }

  function startCamera() {
    setError("");
    if (scannerRef.current) return;

    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 240, height: 240 } },
      false
    );

    scannerRef.current.render(
      (decodedText) => {
        setToken(decodedText);
        lookup(decodedText);
      },
      () => null
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    await lookup();
  }

  async function markCheckedIn() {
    if (!booking || !profile) return;
    if (booking.status === "checked_in") {
      setMessage("This attendee is already checked in.");
      return;
    }
    if (booking.status !== "approved") {
      setError("This booking is not approved yet.");
      return;
    }
    await checkInBooking(booking, profile.id);
    const updated = await getBookingByQrToken(booking.qrToken);
    setBooking(updated);
    setMessage("Attendee checked in.");
  }

  return (
    <Protected roles={["admin", "scanner"]}>
      <section className="section narrow">
        <p className="eyebrow">Scanner</p>
        <h1>Verify attendee QR</h1>
        <p className="lead">Scan the attendee code or paste the QR token manually.</p>

        <div className="scanner-box">
          <div id="qr-reader" />
        </div>

        <div className="actions" style={{ marginTop: 12 }}>
          <button className="button" type="button" onClick={startCamera}>
            Start camera
          </button>
        </div>

        <form className="panel form-grid" onSubmit={submit} style={{ marginTop: 14 }}>
          <label className="field-full">
            QR token
            <input value={token} onChange={(event) => setToken(event.target.value)} />
          </label>
          <button className="button field-full" type="submit">
            <Search size={18} /> Verify token
          </button>
        </form>

        {error && <p className="error">{error}</p>}
        {message && <p className="notice">{message}</p>}

        {booking && (
          <div className="panel" style={{ marginTop: 14 }}>
            <StatusBadge status={booking.status} />
            <h2>{booking.attendeeName}</h2>
            <p className="muted">{booking.eventTitle}</p>
            <p>
              <strong>Email:</strong> {booking.attendeeEmail}
            </p>
            <p>
              <strong>Phone:</strong> {booking.attendeePhone}
            </p>
            <button className="button" onClick={markCheckedIn} type="button">
              <CheckCircle2 size={18} /> Mark checked in
            </button>
          </div>
        )}
      </section>
    </Protected>
  );
}
