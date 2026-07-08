"use client";

import { Copy } from "lucide-react";
import { useState } from "react";

export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="copy-field" onClick={copy} type="button">
      <span>
        <small>{label}</small>
        <strong>{value || "Not set"}</strong>
      </span>
      <span className="copy-action">
        {copied ? "Copied" : <Copy size={18} />}
      </span>
    </button>
  );
}
