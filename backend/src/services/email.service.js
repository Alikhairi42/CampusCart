const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Send a basic email
const sendEmail = async (to, subject, text) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text,
    });

    console.log("Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Email error:", error.message);
    return null;
  }
};

// Account deletion link
const sendDeletionLinkEmail = (to, name, link) => {
  return sendEmail(
    to,
    "Confirm Account Deletion",
    `Hello ${name || "User"},

Click this link to delete your account:
${link}

This link is valid for 15 minutes.`
  );
};

// Account deletion confirmation
const sendAccountDeletionEmail = (to, name) => {
  return sendEmail(
    to,
    "Account Deleted",
    `Hello ${name || "User"},

Your account has been successfully deleted.`
  );
};

module.exports = {
  sendEmail,
  sendDeletionLinkEmail,
  sendAccountDeletionEmail,
};
