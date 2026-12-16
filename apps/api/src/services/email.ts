import nodemailer from "nodemailer";
import type { LeadInput } from "@siam/shared";
import { env } from "../config/env";

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: (env.SMTP_PORT ?? 587) === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

async function send(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  if (!transporter) {
    console.log(`[mail:dev] to=${opts.to} subject="${opts.subject}"\n${opts.text}\n`);
    return;
  }
  await transporter.sendMail({ from: env.MAIL_FROM, ...opts });
}

export async function sendLeadEmails(lead: LeadInput): Promise<void> {
  const kind = lead.source === "audit" ? "Free SEO audit request" : "New enquiry";
  const details = [
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    lead.phone ? `Phone: ${lead.phone}` : null,
    lead.website ? `Website: ${lead.website}` : null,
    lead.service ? `Interested in: ${lead.service}` : null,
    "",
    lead.message,
  ]
    .filter((l) => l !== null)
    .join("\n");

  await send({
    to: env.MAIL_TO,
    replyTo: lead.email,
    subject: `${kind} from ${lead.name}`,
    text: details,
  });

  await send({
    to: lead.email,
    subject: "Thanks for getting in touch",
    text: [
      `Hi ${lead.name.split(" ")[0]},`,
      "",
      "Thanks for your message. I read every enquiry myself and will reply within one working day.",
      "",
      "If it is urgent, message me on WhatsApp at +880 1751 946662.",
      "",
      "Siam Samin",
      "https://siamsamin.com",
    ].join("\n"),
  });
}
