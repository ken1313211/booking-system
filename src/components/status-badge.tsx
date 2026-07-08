import type { BookingStatus } from "@/lib/types";

const labels: Record<BookingStatus, string> = {
  pending_payment: "Pending payment",
  pending_review: "For review",
  approved: "Approved",
  rejected: "Rejected",
  checked_in: "Checked in"
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return <span className={`status status-${status}`}>{labels[status]}</span>;
}
