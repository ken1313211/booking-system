"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CmsFrame } from "@/components/cms-frame";
import { getEvents } from "@/lib/firestore";
import type { EventItem } from "@/lib/types";

export default function CmsEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    getEvents(true).then(setEvents);
  }, []);

  return (
    <CmsFrame>
      <div className="row-actions">
        <div>
          <p className="eyebrow">Events</p>
          <h1>Manage events</h1>
        </div>
        <Link className="button" href="/cms/events/new">
          Add event
        </Link>
      </div>
      <div className="table-list">
        {events.map((event) => (
          <div className="list-item" key={event.id}>
            <div>
              <p className="eyebrow">{event.status}</p>
              <h3>{event.title}</h3>
              <p className="muted">
                {event.venue} | PHP {Number(event.price || 0).toLocaleString()} | Payment:{" "}
                {event.paymentMode === "use_global" ? "Global" : "Custom"}
              </p>
            </div>
            <Link className="button-secondary" href={`/cms/events/${event.id}`}>
              Edit
            </Link>
          </div>
        ))}
      </div>
      {!events.length && (
        <div className="panel">
          <h2>No events yet</h2>
          <p className="muted">Create your first event to publish it on the public site.</p>
        </div>
      )}
    </CmsFrame>
  );
}
