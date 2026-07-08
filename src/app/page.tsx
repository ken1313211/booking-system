"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, ClipboardCheck, Copy, CheckCircle2, QrCode, Sparkles, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { getEvents, getSiteSettings } from "@/lib/firestore";
import type { EventItem, SiteSettings } from "@/lib/types";
import { defaultSiteSettings } from "@/lib/defaults";

export default function HomePage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    getSiteSettings().then(setSettings).catch(() => null);
    getEvents(false).then(setEvents).catch(() => null);
  }, []);

  return (
    <>
      {/* ── HERO ── */}
      <section className="section hero home-hero">
        <div className="hero-copy animate-rise">
          <p className="eyebrow">
            <Zap size={12} /> {settings.siteName}
          </p>
          <h1>
            Book events<br />
            <span>without the hassle.</span>
          </h1>
          <p>{settings.intro}</p>
          <div className="actions">
            <Link className="button" href="/events">
              Browse events <ArrowRight size={16} />
            </Link>
            <Link className="button-secondary" href="/dashboard">
              My bookings
            </Link>
          </div>
          <div className="hero-metrics" aria-label="Highlights">
            <div>
              <strong>{events.length || "—"}</strong>
              <span>Live events</span>
            </div>
            <div>
              <strong>QR</strong>
              <span>Verified entry</span>
            </div>
            <div>
              <strong>CMS</strong>
              <span>Full control</span>
            </div>
          </div>
        </div>

        <div
          className="hero-media home-hero-media"
          style={settings.bannerUrl ? { backgroundImage: `url(${settings.bannerUrl})` } : undefined}
          aria-label="Event visual"
        >
          <div className="glass-ticket ticket-float">
            <div>
              <p className="eyebrow">Live booking</p>
              <h3>{events[0]?.title || "Featured Event"}</h3>
              <p>{events[0]?.venue || "Venue details appear here"}</p>
            </div>
            <span className="pulse-dot" />
          </div>
          <div className="glass-payment payment-float">
            <div className="payment-row">
              <span>GCash</span>
              <button aria-label="Copy preview">
                <Copy size={14} />
              </button>
            </div>
            <div className="animated-bars" aria-hidden="true">
              <span /><span /><span />
            </div>
          </div>
          <div className="glass-qr qr-float" aria-hidden="true">
            <QrCode size={40} />
            <CheckCircle2 size={18} />
          </div>
        </div>
      </section>

      {/* ── EVENTS SHOWCASE ── */}
      <section className="section active-events-section top-events-section">
        <div className="row-actions">
          <div>
            <p className="eyebrow"><Sparkles size={12} /> Active events</p>
            <h2>Ready for booking</h2>
          </div>
          <Link className="button-secondary button-small" href="/events">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="cards-grid event-showcase">
          {events.slice(0, 3).map((event) => (
            <Link href={`/events/${event.id}`} className="card event-card" key={event.id}>
              <div
                className={`event-image ${event.bannerUrl ? "custom" : ""}`}
                style={event.bannerUrl ? { backgroundImage: `url(${event.bannerUrl})` } : undefined}
              />
              <div className="card-body">
                <p className="eyebrow">{event.startsAt || "Upcoming"}</p>
                <h3>{event.title}</h3>
                <p className="muted">{event.venue}</p>
                <strong style={{ color: "var(--accent)" }}>
                  PHP {Number(event.price || 0).toLocaleString()}
                </strong>
              </div>
            </Link>
          ))}
          {!events.length && (
            <div className="panel" style={{ gridColumn: "1 / -1" }}>
              <h3>No published events yet</h3>
              <p className="muted">Admins can add events in the CMS.</p>
            </div>
          )}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="section home-flow">
        <p className="eyebrow" style={{ textAlign: "center" }}>How it works</p>
        <h2 style={{ textAlign: "center", fontSize: "clamp(1.6rem,3vw,2.4rem)", fontWeight: 800, marginBottom: 28, letterSpacing: "-.02em" }}>
          Three simple steps
        </h2>
        <div className="grid">
          <div className="panel feature-panel">
            <CalendarCheck size={28} />
            <h3 style={{ marginTop: 14 }}>Book</h3>
            <p className="muted">Choose an event and reserve your attendee slot instantly.</p>
          </div>
          <div className="panel feature-panel">
            <ClipboardCheck size={28} />
            <h3 style={{ marginTop: 14 }}>Pay & upload</h3>
            <p className="muted">Copy payment details, send payment, and upload your proof.</p>
          </div>
          <div className="panel feature-panel">
            <QrCode size={28} />
            <h3 style={{ marginTop: 14 }}>Get QR</h3>
            <p className="muted">After approval, your QR code appears in your dashboard.</p>
          </div>
        </div>
      </section>
    </>
  );
}
