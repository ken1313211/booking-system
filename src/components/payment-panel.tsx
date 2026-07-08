import { CopyField } from "@/components/copy-field";
import type { PaymentDetails } from "@/lib/types";

export function PaymentPanel({ details }: { details: PaymentDetails }) {
  return (
    <div className="panel payment-panel">
      <div>
        <p className="eyebrow">Payment details</p>
        <h2>Pay using GCash or bank transfer</h2>
      </div>
      <div className="copy-grid">
        <CopyField label="GCash account name" value={details.gcashName} />
        <CopyField label="GCash number" value={details.gcashNumber} />
        <CopyField label="Bank name" value={details.bankName} />
        <CopyField label="Bank account name" value={details.bankAccountName} />
        <CopyField label="Bank account number" value={details.bankAccountNumber} />
      </div>
      {details.notes && <p className="muted">{details.notes}</p>}
    </div>
  );
}
