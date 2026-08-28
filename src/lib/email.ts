import { promises as fs } from "node:fs";
import path from "node:path";
import { SHOP } from "@data/shop";
import type { Booking } from "@/lib/types";
import { buildIcs, googleCalendarUrl } from "@/lib/calendar";
import { DEMO_MODE, DEMO_NOTICE } from "@/lib/demo";
import { workOrderHtml, workOrderText, workOrderTitle } from "@/lib/workOrder";

/**
 * Sends the work order to the shop.
 *
 * Three modes, chosen by what's in the environment:
 *   1. RESEND_API_KEY set        -> Resend HTTP API (no SMTP config needed)
 *   2. SMTP_HOST + creds set     -> Nodemailer
 *   3. neither                   -> console.log the work order AND write it to
 *                                   data/outbox/<id>.txt so it's inspectable
 *
 * Mode 3 is the default for local dev. It is deliberately loud: a booking that
 * didn't reach the shop must never look like one that did, so the return value
 * records exactly what happened and the confirmation screen reflects it.
 */

export interface DeliveryResult {
  emailed: boolean;
  detail: string;
}

function shopEmail(): string {
  return process.env.SHOP_EMAIL || SHOP.email;
}

function fromAddress(): string {
  return process.env.MAIL_FROM || "Next Level Auto <onboarding@resend.dev>";
}

export async function sendWorkOrder(booking: Booking): Promise<DeliveryResult> {
  const subject = `New booking · ${workOrderTitle(booking)}`;
  const text =
    workOrderText(booking) + `\n\nAdd to Google Calendar:\n${googleCalendarUrl(booking)}\n`;
  const html =
    workOrderHtml(booking) +
    `<p><a href="${googleCalendarUrl(booking)}">Add to Google Calendar</a></p>`;
  const ics = buildIcs(booking);

  // Demo mode never sends, even with credentials present. This is checked
  // before the transports rather than inside them so there is exactly one way
  // for a preview booking to reach the shop: someone sets NEXT_PUBLIC_DEMO_MODE
  // to false on purpose.
  if (DEMO_MODE) {
    console.log(`[email] ${booking.id} — suppressed. ${DEMO_NOTICE}`);
    return { emailed: false, detail: DEMO_NOTICE };
  }

  try {
    if (process.env.RESEND_API_KEY) {
      return await sendViaResend({ subject, text, html, ics, booking });
    }
    if (process.env.SMTP_HOST) {
      return await sendViaSmtp({ subject, text, html, ics, booking });
    }
    return await writeToOutbox({ subject, text, ics, booking });
  } catch (err) {
    const detail = `Send failed: ${err instanceof Error ? err.message : String(err)}`;
    console.error(`[email] ${booking.id} — ${detail}`);
    // Still drop it in the outbox so the work order isn't lost.
    await writeToOutbox({ subject, text, ics, booking }).catch(() => {});
    return { emailed: false, detail };
  }
}

interface Payload {
  subject: string;
  text: string;
  html?: string;
  ics: string;
  booking: Booking;
}

async function sendViaResend({ subject, text, html, ics, booking }: Payload): Promise<DeliveryResult> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress(),
      to: [shopEmail()],
      subject,
      text,
      html,
      attachments: [
        {
          filename: `${booking.id}.ics`,
          content: Buffer.from(ics, "utf8").toString("base64"),
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend returned ${res.status}: ${await res.text()}`);
  }
  return { emailed: true, detail: `Emailed to ${shopEmail()} via Resend.` };
}

async function sendViaSmtp({ subject, text, html, ics, booking }: Payload): Promise<DeliveryResult> {
  const nodemailer = (await import("nodemailer")).default;

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  await transport.sendMail({
    from: fromAddress(),
    to: shopEmail(),
    replyTo: booking.customer.email || undefined,
    subject,
    text,
    html,
    icalEvent: { filename: `${booking.id}.ics`, method: "PUBLISH", content: ics },
  });

  return { emailed: true, detail: `Emailed to ${shopEmail()} via SMTP.` };
}

/** No mail credentials: log it and leave it on disk. */
async function writeToOutbox({ subject, text, ics, booking }: Payload): Promise<DeliveryResult> {
  console.log(
    `\n===== WORK ORDER (not emailed — no RESEND_API_KEY or SMTP_HOST) =====\n` +
      `To: ${shopEmail()}\nSubject: ${subject}\n\n${text}\n` +
      `=====================================================================\n`,
  );

  const dir = path.join(process.cwd(), "data", "outbox");
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      path.join(dir, `${booking.id}.txt`),
      `To: ${shopEmail()}\nSubject: ${subject}\n\n${text}`,
      "utf8",
    );
    await fs.writeFile(path.join(dir, `${booking.id}.ics`), ics, "utf8");
  } catch (err) {
    // Read-only filesystem (Vercel) — the console log above is still the record.
    console.warn(`[email] could not write outbox: ${err instanceof Error ? err.message : err}`);
  }

  return {
    emailed: false,
    detail:
      "No mail credentials configured — work order logged to the server console and data/outbox/.",
  };
}
