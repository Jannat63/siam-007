import nodemailer from "nodemailer";
import type { LeadInput } from "@siam/shared";
import { env, isProd } from "../config/env";
import { logger } from "../lib/logger";

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: (env.SMTP_PORT ?? 587) === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

/** Header values must be one line. Strips anything that could start a new header. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

async function send(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  const message = { from: env.MAIL_FROM, ...opts, subject: oneLine(opts.subject) };
  if (!transporter) {
    // No SMTP configured: show the email in the logs instead of sending it
    logger.info({ to: message.to, subject: message.subject, text: message.text }, "[mail:dev] email not sent (SMTP_HOST is empty)");
    return;
  }
  await transporter.sendMail(message);
}

/** Called once at startup so a wrong SMTP password shows up in the logs, not after the first lead. */
export async function verifyMailTransport(): Promise<void> {
  if (!transporter) {
    if (isProd) {
      logger.warn("SMTP_HOST is empty: lead notification emails will NOT be sent. Leads are still saved in /admin/leads.");
    }
    return;
  }
  try {
    await transporter.verify();
    logger.info("SMTP connection verified");
  } catch (err) {
    logger.error({ err }, "SMTP verification failed: lead emails will not be delivered until this is fixed");
  }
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
