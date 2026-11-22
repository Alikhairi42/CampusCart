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

const sendEmail =  async(to, subject, text)=>
{
  try{
    const info =  await transporter.sendMail({
      to:to,
      subject:subject,
      text:text
    });
    console.log("Email sent " + info.messageId);
  }
  catch(error)
  {
    console.error("Email error : " + error.message);
    return null;
  }
};

const sendDeletionLinkEmail = async (to, name, link) =>{

  await sendEmail(to,
    "Confirm Deleting Account",
    `Hello ${name || "User"}
    Click this link to confirm deleting your accout,
    ${link}
    this link is valid for 15 minutes`
  );
};

const sendDeletionEmail = async(to, name)=>{
  await sendEmail(to,
    "Deleting Account",
    "Your account is deleted successfuly"
  );
};

const sendDataExportEmail = async (to, name)=>{
  await sendEmail(to,
    "Exporting Data",
    "Your data is exported successfuly"
  );
}

module.exports = {sendEmail, sendDeletionLinkEmail, sendDeletionEmail, sendDataExportEmail}
