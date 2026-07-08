type NotificationPayload = {
  to: string;
  subject: string;
  html: string;
};

async function sendNotification(payload: NotificationPayload) {
  try {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    console.warn("Notification was not sent", error);
  }
}

export async function notifyBookingSubmitted(to: string, eventTitle: string) {
  if (!to) return;
  await sendNotification({
    to,
    subject: `Booking received: ${eventTitle}`,
    html: `<p>Your booking for <strong>${eventTitle}</strong> was received and is now waiting for payment review.</p>`
  });
}

export async function notifyBookingApproved(to: string, eventTitle: string) {
  if (!to) return;
  await sendNotification({
    to,
    subject: `QR released: ${eventTitle}`,
    html: `<p>Your booking for <strong>${eventTitle}</strong> has been approved. Log in to your dashboard to view your QR code.</p>`
  });
}
