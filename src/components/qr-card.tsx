"use client";

import { QRCodeSVG } from "qrcode.react";

export function QrCard({ value }: { value: string }) {
  return (
    <div className="qr-card">
      <QRCodeSVG value={value} size={220} level="M" includeMargin />
      <p className="muted">Show this code at the event entrance.</p>
    </div>
  );
}
