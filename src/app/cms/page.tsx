"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CmsFrame } from "@/components/cms-frame";
import { getAllBookings, getEvents } from "@/lib/firestore";
import type { Booking, EventItem } from "@/lib/types";

export default function CmsHomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    getEvents(true).then(setEvents);
    getAllBookings().then(setBookings);
  }, []);

  const pending = bookings.filter((booking) => booking.status === "pending_review").length;
  const checkedIn = bookings.filter((booking) => booking.status === "checked_in").length;

  return (
    <CmsFrame>
      <p className="eyebrow">CMS</p>
      <h1>Organizer control center</h1>
      <div className="grid">
        <div className="panel">
          <h3>{events.length}</h3>
          <p className="muted">Total events</p>
        </div>
        <div className="panel">
          <h3>{pending}</h3>
          <p className="muted">Bookings for review</p>
        </div>
        <div className="panel">
          <h3>{checkedIn}</h3>
          <p className="muted">Checked in attendees</p>
        </div>
      </div>
      <div className="actions" style={{ marginTop: 18 }}>
        <Link className="button" href="/cms/events">
          Manage events
        </Link>
        <Link className="button-secondary" href="/cms/bookings">
          Review bookings
        </Link>
      </div>
    </CmsFrame>
  );
}
