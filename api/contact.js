const MAX_LENGTHS = { name: 100, email: 254, subject: 150, message: 5000 };

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }

  const { name, email, subject, message } = request.body || {};
  const values = { name, email, subject, message };
  if (Object.entries(MAX_LENGTHS).some(([field, maximum]) => typeof values[field] !== "string" || values[field].trim().length > maximum)) {
    return response.status(400).json({ error: "Please check your details and keep each field within its length limit." });
  }
  if (name.trim().length < 2 || subject.trim().length < 3 || message.trim().length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return response.status(400).json({ error: "Enter a valid email address and complete all required fields." });
  }

  const apiKey = globalThis.process.env.RESEND_API_KEY;
  const recipient = globalThis.process.env.CONTACT_EMAIL;
  if (!apiKey || !recipient) {
    return response.status(503).json({ error: "The contact service is not configured yet. Please email me directly." });
  }

  try {
    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: globalThis.process.env.CONTACT_FROM_EMAIL || "Portfolio contact <onboarding@resend.dev>",
        to: [recipient],
        reply_to: email.trim(),
        subject: `[Portfolio] ${subject.trim()}`,
        text: `From: ${name.trim()} <${email.trim()}>\n\n${message.trim()}`,
      }),
    });
    if (!delivery.ok) {
      const providerError = await delivery.json().catch(() => ({}));
      console.error("Contact email provider returned an error:", providerError.message || delivery.status);
      return response.status(502).json({ error: "The email service could not deliver your message. Please try again later." });
    }
    return response.status(200).json({ ok: true });
  } catch (error) {
    console.error("Contact email request failed:", error.message);
    return response.status(502).json({ error: "The email service is temporarily unavailable. Please try again later." });
  }
}
