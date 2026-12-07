import process from "node:process";
import { Buffer } from "node:buffer";

const MAX_BODY_BYTES = 16_384;

function json(body: object, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, { Allow: "POST" });
    }

    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return json({ error: "Expected JSON" }, 415);
    }

    // Browsers must submit from this site. This is not a replacement for rate limiting.
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) {
      return json({ error: "Invalid origin" }, 403);
    }

    let body: Record<string, unknown>;
    try {
      const reader = request.body?.getReader();
      if (!reader) return json({ error: "Missing body" }, 400);
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_BODY_BYTES) {
          await reader.cancel();
          return json({ error: "Message too large" }, 413);
        }
        chunks.push(value);
      }
      const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return json({ error: "Invalid body" }, 400);
      }
      body = parsed;
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    // Honeypot: silently discard automated submissions that fill this hidden field.
    if (body.website) return json({ success: true });

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (
      !name || name.length > 100 || /[\r\n]/.test(name) ||
      email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      !/^[0-9]{6,15}$/.test(phone) ||
      !message || message.length > 5000
    ) {
      return json({ error: "Invalid contact fields" }, 400);
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.CONTACT_TO_EMAIL;
    if (!apiKey || !from || !to) {
      return json({ error: "Contact service is not configured" }, 503);
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: email,
          subject: `Nuevo contacto desde el portfolio: ${name}`,
          text: `Nombre: ${name}\nEmail: ${email}\nTeléfono: ${phone}\n\nMensaje:\n${message}`,
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        console.error("Resend rejected contact email", response.status);
        return json({ error: "Unable to send message" }, 502);
      }
      const result = await response.json();
      if (typeof result.id !== "string" || !result.id) {
        return json({ error: "Unable to confirm message" }, 502);
      }
      return json({ success: true });
    } catch {
      console.error("Resend contact request failed");
      return json({ error: "Unable to send message" }, 502);
    }
  },
};
