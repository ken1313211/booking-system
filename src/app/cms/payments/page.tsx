"use client";

import { FormEvent, useEffect, useState } from "react";
import { CmsFrame } from "@/components/cms-frame";
import { PaymentForm } from "@/components/payment-form";
import { defaultPaymentDetails } from "@/lib/defaults";
import { getGlobalPaymentSettings, saveGlobalPaymentSettings } from "@/lib/firestore";
import type { PaymentDetails } from "@/lib/types";

export default function CmsPaymentsPage() {
  const [payment, setPayment] = useState<PaymentDetails>(defaultPaymentDetails);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getGlobalPaymentSettings().then(setPayment);
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    await saveGlobalPaymentSettings(payment);
    setMessage("Global payment details saved.");
  }

  return (
    <CmsFrame>
      <p className="eyebrow">Payments</p>
      <h1>Global payment methods</h1>
      <p className="lead">Events can reuse these details or override them individually.</p>
      <form className="panel form-grid" onSubmit={save}>
        <PaymentForm value={payment} onChange={setPayment} />
        <button className="button field-full" type="submit">
          Save payment settings
        </button>
        {message && <p className="notice field-full">{message}</p>}
      </form>
    </CmsFrame>
  );
}
