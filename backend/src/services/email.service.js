const nodemailer = require("nodemailer");

const sentEmails = [];
let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;
  const { SMTP_USER, SMTP_PASS, SMTP_HOST, SMTP_PORT, NODE_ENV } = process.env;

  if (SMTP_USER && SMTP_PASS) {
    return (transporter = nodemailer.createTransport({
      host: SMTP_HOST || "smtp.gmail.com",
      port: Number(SMTP_PORT) || 465,
      secure: (Number(SMTP_PORT) || 465) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    }));
  }
  if (NODE_ENV === "test") {
    return (transporter = { sendMail: async (opts) => ({ messageId: `test-${Date.now()}`, opts }) });
  }
  const acc = await nodemailer.createTestAccount();
  return (transporter = nodemailer.createTransport({
    host: acc.smtp.host,
    port: acc.smtp.port,
    secure: acc.smtp.secure,
    auth: { user: acc.user, pass: acc.pass },
  }));
};

const sendEmail = async ({ to, subject, text }) => {
  if (!to) return null;
  const mail = {
    from: process.env.EMAIL_FROM || process.env.SMTP_USER || '"CampusCart" <no-reply@campuscart.local>',
    to,
    subject,
    text,
    html: `<div style="font-family:sans-serif;padding:20px;border:1px solid #ddd;border-radius:8px;"><h3>${subject}</h3><p>${text.replace(/\n/g, "<br/>")}</p></div>`,
  };
  sentEmails.push({ ...mail, sentAt: new Date().toISOString() });
  try {
    const info = await (await getTransporter()).sendMail(mail);
    const url = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : null;
    if (url) console.log(`[EMAIL] 📬 View online: ${url}`);
    return info;
  } catch (err) {
    console.error("[EMAIL] Error:", err.message);
    return null;
  }
};

const sendDeletionLinkEmail = (to, name, link) =>
  sendEmail({ to, subject: "Confirm Account Deletion - CampusCart (GDPR)", text: `Hello ${name || "User"},\n\nClick below to delete your account (valid 15m):\n${link}` });

module.exports = {
  sendEmail,
  sendDeletionLinkEmail,
  sendDeletionEmail: (to, link) => sendDeletionLinkEmail(to, "User", link),
  sendAccountDeletionEmail: (to, name) =>
    sendEmail({ to, subject: "Account Deletion Confirmation - CampusCart (GDPR)", text: `Hello ${name || "User"},\n\nYour account has been deleted per GDPR Article 17.` }),
  sendDataExportEmail: (to, name) =>
    sendEmail({ to, subject: "Personal Data Export Confirmation - CampusCart (GDPR)", text: `Hello ${name || "User"},\n\nYour data export was generated per GDPR Article 15/20.` }),
  getSentEmails: () => [...sentEmails],
  clearSentEmails: () => { sentEmails.length = 0; },
};
