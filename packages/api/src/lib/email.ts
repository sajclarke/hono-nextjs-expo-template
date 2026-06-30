const PLUNK_API_KEY = process.env["PLUNK_API_KEY"];
const PLUNK_API_URL = "https://api.useplunk.com/v1/send";

async function sendEmail(options: {
  to: string;
  subject: string;
  body: string;
}): Promise<void> {
  if (process.env["NODE_ENV"] !== "production" || !PLUNK_API_KEY) {
    console.log("[email]", options.to, options.subject);
    return;
  }

  const res = await fetch(PLUNK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PLUNK_API_KEY}`,
    },
    body: JSON.stringify({
      to: options.to,
      subject: options.subject,
      body: options.body,
    }),
  });

  if (!res.ok) {
    console.error("[email] Plunk error", res.status, await res.text());
  }
}

export async function sendNewReportNotification(
  report: {
    id: string;
    text: string;
    numberTotal: number;
    latitude: number;
    longitude: number;
  },
  adminEmails: string[]
): Promise<void> {
  const dashboardUrl = `${process.env["WEB_URL"] ?? "http://localhost:3001"}/home`;

  await Promise.all(
    adminEmails.map((email) =>
      sendEmail({
        to: email,
        subject: `New report — ${report.text}`,
        body: `
          <p>A new report has been submitted.</p>
          <ul>
            <li><strong>Location:</strong> ${report.text}</li>
            <li><strong>Count:</strong> ${report.numberTotal}</li>
            <li><strong>Coordinates:</strong> ${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}</li>
          </ul>
          <p><a href="${dashboardUrl}">View on dashboard →</a></p>
        `,
      })
    )
  );
}

export async function sendPasswordReset(
  email: string,
  resetUrl: string
): Promise<void> {
  await sendEmail({
    to: email,
    subject: "Reset your YOUR_APP_NAME password",
    body: `
      <p>Click the link below to reset your password. This link expires in 1 hour.</p>
      <p><a href="${resetUrl}">Reset password →</a></p>
      <p>If you did not request this, you can safely ignore this email.</p>
    `,
  });
}
