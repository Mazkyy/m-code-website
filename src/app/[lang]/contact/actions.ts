"use server";

export type ContactState = { status: "idle" | "success" | "invalid" | "error" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Delivers contact form messages. Set CONTACT_WEBHOOK_URL (e.g. a Discord channel
 * webhook) in .env.local to receive them; without it, messages are logged to the
 * server console, which is handy in development.
 */
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real users never fill this hidden field
  if (String(formData.get("company") ?? "").trim()) return { status: "success" };

  const name = String(formData.get("name") ?? "").trim().slice(0, 100);
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  const message = String(formData.get("message") ?? "").trim().slice(0, 4000);

  if (name.length < 2 || !EMAIL_RE.test(email) || message.length < 10) {
    return { status: "invalid" };
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) {
    console.info("[contact] New message (no CONTACT_WEBHOOK_URL set):", { name, email, message });
    return { status: "success" };
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "M-Code • Yhteydenotto",
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: `Uusi viesti: ${name}`,
            description: message,
            color: 0xc6ff3d,
            fields: [{ name: "Sähköposti", value: email }],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
    return { status: res.ok ? "success" : "error" };
  } catch {
    return { status: "error" };
  }
}
