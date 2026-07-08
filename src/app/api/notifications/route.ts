import { NextResponse } from "next/server";

type NotificationPayload = {
  to?: string;
  subject?: string;
  html?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json()) as NotificationPayload;

  if (!payload.to || !payload.subject || !payload.html) {
    return NextResponse.json({ sent: false, error: "Missing notification fields" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Booking System <onboarding@resend.dev>";

  if (!apiKey) {
    console.log("Email skipped because RESEND_API_KEY is not configured", payload);
    return NextResponse.json({ sent: false, reason: "RESEND_API_KEY is not configured" });
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html
    })
  });

  if (!response.ok) {
    const error = await response.text();
    return NextResponse.json({ sent: false, error }, { status: 502 });
  }

  return NextResponse.json({ sent: true });
}
