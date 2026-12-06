const nodemailer = require("nodemailer");
//===============this is salah's part===========================================
const smtpPort = Number(process.env.SMTP_PORT) || 465;

const options = {
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: smtpPort,
  secure: smtpPort === 465, // true for 465, false for other ports
}
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    options.auth = {
      user: process.env.SMTP_USER,
      pass : process.env.SMTP_PASS
    };
  }
const transporter = nodemailer.createTransport(options);

const sendEmail = async (to, subject, text) => {
  try {
    const info = await transporter.sendMail({
      from : process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    console.log("Email sent " + info.messageId);
    return true;
  } catch (error) {
    console.error("Email delivery failed:", {
  message: error.message,
  code: error.code,
});
    return false;
  }
};

const sendDeletionLinkEmail = async (to, name, link) => {
  return sendEmail(to,
    "Confirm Deleting Account",
    `Hello ${name || "User"}
    Click this link to confirm deleting your account,
    ${link}
    this link is valid for 15 minutes`
  );
};

const sendDeletionEmail = async (to, name) => {
  return sendEmail(to,
    "Deleting Account",
    ` Hello ${name },
        Your account is deleted successfully`
  );
};

const sendDataExportEmail = async (to, name) => {
  return sendEmail(to,
    "Exporting Data",
    `Hello ${name}
      Your data is exported successfully`
  );
};

module.exports = {sendEmail, sendDeletionLinkEmail, sendDeletionEmail, sendDataExportEmail}
