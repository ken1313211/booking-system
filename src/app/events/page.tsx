"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getEvents } from "@/lib/firestore";
import type { EventItem } from "@/lib/types";

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getEvents(false)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return events;
    return events.filter((event) =>
      [event.title, event.description, event.venue, event.startsAt]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [events, search]);

  return (
    <section className="section">
      <div className="directory-hero">
        <div>
          <p className="eyebrow">Events</p>
          <h1>Choose your event</h1>
          <p className="lead">Book your slot, pay through the listed details, and upload proof for approval.</p>
        </div>
        <label className="search-box">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search event, venue, date"
          />
        </label>
      </div>

      {loading && <p className="muted">Loading events...</p>}
      <div className="cards-grid">
        {filteredEvents.map((event) => (
          <Link href={`/events/${event.id}`} className="card event-card" key={event.id}>
            <div
              className={`event-image ${event.bannerUrl ? "custom" : ""}`}
              style={event.bannerUrl ? { backgroundImage: `url(${event.bannerUrl})` } : undefined}
            />
            <div className="card-body">
              <p className="eyebrow">{event.startsAt || "Upcoming"}</p>
              <h3>{event.title}</h3>
              <p className="muted">{event.description}</p>
              <p>
                <strong>{event.venue}</strong>
              </p>
              <strong>PHP {Number(event.price || 0).toLocaleString()}</strong>
            </div>
          </Link>
        ))}
      </div>
      {!loading && !filteredEvents.length && (
        <div className="panel">
          <h2>{events.length ? "No matching events" : "No events are published yet"}</h2>
          <p className="muted">
            {events.length ? "Try another search term." : "Please check again soon."}
          </p>
        </div>
      )}
    </section>
  );
}
