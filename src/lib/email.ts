import "server-only";
import nodemailer from "nodemailer";
import { formatDateTime } from "./dates";

// Sends mail through any SMTP server (Gmail, Mailtrap, Resend SMTP, ...).
// Without SMTP settings the email is printed to the server console instead, so local setup needs no account.

function transporter() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

type ConfirmationEmail = {
  to: string;
  name: string;
  code: string;
  ticketName: string;
  event: { name: string; startAt: Date; venue: string | null; mode: string; onlineUrl: string | null; organizerName: string };
  ticketUrl: string;
};

export async function sendRegistrationEmail(data: ConfirmationEmail) {
  const where = data.event.mode === "ONLINE" ? data.event.onlineUrl || "Online" : data.event.venue || "";
  const subject = `You're registered: ${data.event.name} (${data.code})`;
  const text = [
    `Hi ${data.name},`,
    ``,
    `Your registration for ${data.event.name} is confirmed.`,
    `Registration ID: ${data.code}`,
    `Ticket: ${data.ticketName}`,
    `When: ${formatDateTime(data.event.startAt)} IST`,
    `Where: ${where}`,
    ``,
    `View or download your ticket: ${data.ticketUrl}`,
    ``,
    `— ${data.event.organizerName}`,
  ].join("\n");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0f172a">
    <h2 style="color:#2563eb">You're registered! 🎉</h2>
    <p>Hi ${escapeHtml(data.name)},</p>
    <p>Your registration for <strong>${escapeHtml(data.event.name)}</strong> is confirmed.</p>
    <table style="border-collapse:collapse;width:100%;margin:16px 0">
      <tr><td style="padding:6px 0;color:#64748b">Registration ID</td><td style="font-family:monospace;font-weight:bold">${data.code}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b">Ticket</td><td>${escapeHtml(data.ticketName)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748b">When</td><td>${formatDateTime(data.event.startAt)} IST</td></tr>
      <tr><td style="padding:6px 0;color:#64748b">Where</td><td>${escapeHtml(where)}</td></tr>
    </table>
    <p><a href="${data.ticketUrl}" style="background:#2563eb;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">View your ticket</a></p>
    <p style="color:#64748b;font-size:13px">Show the QR code on your ticket at the entrance.</p>
  </div>`;

  const t = transporter();
  if (!t) {
    console.log(`\n📧 [email not sent: SMTP not configured]\nTo: ${data.to}\nSubject: ${subject}\n\n${text}\n`);
    return { delivered: false };
  }
  await t.sendMail({ from: process.env.EMAIL_FROM || "EventHive <no-reply@eventhive.local>", to: data.to, subject, text, html });
  return { delivered: true };
}
