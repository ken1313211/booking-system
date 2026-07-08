"use client";

import type { PaymentDetails } from "@/lib/types";

export function PaymentForm({
  value,
  onChange,
  prefix = "payment"
}: {
  value: PaymentDetails;
  onChange: (next: PaymentDetails) => void;
  prefix?: string;
}) {
  function setField(field: keyof PaymentDetails, fieldValue: string) {
    onChange({ ...value, [field]: fieldValue });
  }

  return (
    <>
      <label className="field">
        GCash account name
        <input value={value.gcashName} onChange={(e) => setField("gcashName", e.target.value)} />
      </label>
      <label className="field">
        GCash number
        <input value={value.gcashNumber} onChange={(e) => setField("gcashNumber", e.target.value)} />
      </label>
      <label className="field">
        Bank name
        <input value={value.bankName} onChange={(e) => setField("bankName", e.target.value)} />
      </label>
      <label className="field">
        Bank account name
        <input
          value={value.bankAccountName}
          onChange={(e) => setField("bankAccountName", e.target.value)}
        />
      </label>
      <label className="field">
        Bank account number
        <input
          value={value.bankAccountNumber}
          onChange={(e) => setField("bankAccountNumber", e.target.value)}
        />
      </label>
      <label className="field-full">
        Payment notes
        <textarea
          name={`${prefix}-notes`}
          value={value.notes}
          onChange={(e) => setField("notes", e.target.value)}
        />
      </label>
    </>
  );
}
