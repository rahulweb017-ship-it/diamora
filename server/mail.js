// Email through any SMTP account. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and MAIL_FROM in server/.env.
// Until then nothing is sent, and the website does not tell customers that an email is on its way.
import nodemailer from 'nodemailer';

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
export const mailOn = !!(SMTP_HOST && MAIL_FROM);
const transport = mailOn && nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT) || 587, secure: Number(SMTP_PORT) === 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined });

const oneLine = (s) => String(s).replace(/[\r\n]+/g, ' ');
export async function sendMail({ to, subject, text, replyTo }) {
  if (!mailOn || !to) return false;
  try { await transport.sendMail({ from: MAIL_FROM, to: oneLine(to), subject: oneLine(subject), text, replyTo }); return true; } catch (e) { console.error('Email not sent:', e.message); return false; }
}
