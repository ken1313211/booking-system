"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PaymentForm } from "@/components/payment-form";
import { defaultPaymentDetails } from "@/lib/defaults";
import { getEvent, saveEvent, uploadPublicFile } from "@/lib/firestore";
import type { EventItem, PaymentDetails, PaymentMode } from "@/lib/types";

type EditorState = {
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  price: number;
  capacity: number;
  status: "draft" | "published" | "archived";
  bannerUrl: string;
  accentColor: string;
  paymentMode: PaymentMode;
  paymentDetails: PaymentDetails;
};

const blankEvent: EditorState = {
  title: "",
  description: "",
  venue: "",
  startsAt: "",
  price: 0,
  capacity: 100,
  status: "draft",
  bannerUrl: "",
  accentColor: "#0f9f75",
  paymentMode: "use_global",
  paymentDetails: defaultPaymentDetails
};

export function EventEditor({ eventId }: { eventId?: string }) {
  const router = useRouter();
  const [state, setState] = useState<EditorState>(blankEvent);
  const [banner, setBanner] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!eventId) return;
    getEvent(eventId).then((event) => {
      if (!event) return;
      setState({
        title: event.title,
        description: event.description,
        venue: event.venue,
        startsAt: event.startsAt,
        price: event.price,
        capacity: event.capacity,
        status: event.status,
        bannerUrl: event.bannerUrl,
        accentColor: event.accentColor,
        paymentMode: event.paymentMode,
        paymentDetails: event.paymentDetails || defaultPaymentDetails
      });
    });
  }, [eventId]);

  function setField<K extends keyof EditorState>(field: K, value: EditorState[K]) {
    setState({ ...state, [field]: value });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    let bannerUrl = state.bannerUrl;
    if (banner) bannerUrl = await uploadPublicFile("events/banners", banner);
    const id = await saveEvent({ id: eventId, ...state, bannerUrl } as Partial<EventItem>);
    setMessage("Event saved.");
    router.replace(`/cms/events/${id}`);
  }

  return (
    <form className="panel form-grid" onSubmit={submit}>
      <label className="field">
        Event title
        <input value={state.title} onChange={(e) => setField("title", e.target.value)} required />
      </label>
      <label className="field">
        Status
        <select value={state.status} onChange={(e) => setField("status", e.target.value as EditorState["status"])}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      <label className="field-full">
        Description
        <textarea value={state.description} onChange={(e) => setField("description", e.target.value)} />
      </label>
      <label className="field">
        Venue
        <input value={state.venue} onChange={(e) => setField("venue", e.target.value)} />
      </label>
      <label className="field">
        Date/time
        <input value={state.startsAt} onChange={(e) => setField("startsAt", e.target.value)} />
      </label>
      <label className="field">
        Price
        <input
          type="number"
          min="0"
          value={state.price}
          onChange={(e) => setField("price", Number(e.target.value))}
        />
      </label>
      <label className="field">
        Capacity
        <input
          type="number"
          min="1"
          value={state.capacity}
          onChange={(e) => setField("capacity", Number(e.target.value))}
        />
      </label>
      <label className="field">
        Accent color
        <input type="color" value={state.accentColor} onChange={(e) => setField("accentColor", e.target.value)} />
      </label>
      <label className="field">
        Banner image
        <input type="file" accept="image/*" onChange={(e) => setBanner(e.target.files?.[0] ?? null)} />
      </label>
      <label className="field-full">
        Payment source
        <select value={state.paymentMode} onChange={(e) => setField("paymentMode", e.target.value as PaymentMode)}>
          <option value="use_global">Use global payment settings</option>
          <option value="custom">Use custom payment settings for this event</option>
        </select>
      </label>
      {state.paymentMode === "custom" && (
        <PaymentForm
          value={state.paymentDetails}
          onChange={(next) => setField("paymentDetails", next)}
          prefix="event-payment"
        />
      )}
      <button className="button field-full" type="submit">
        Save event
      </button>
      {message && <p className="notice field-full">{message}</p>}
    </form>
  );
}
