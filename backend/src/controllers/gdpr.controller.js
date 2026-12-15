const gdprService = require("../services/gdpr.service");
const escapeHtml = require("escape-html");
const AppError = require("../utils/AppError");
//===============this is salah's part===========================================

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/",
};

const Exportdata = async (req, res, next) => {
  try {
    const data = await gdprService.Exportdata(req.user.userId);
    res.setHeader("Content-Disposition", 'attachment; filename="gdpr-export.json"');
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
};

const DeleteAccount = async (req, res, next) => {
  try {
    const baseUrl = process.env.PUBLIC_BASE_URL;
    if (!baseUrl)
    throw new AppError("PUBLIC_BASE_URL is not configured", 500, "CONFIGURATION_ERROR");
    const result = await gdprService.RequestDeleteAccount(req.user.userId, req.body.password, baseUrl);
    res.status(200).json({ success: true, pendingConfirmation: true, data: result.message });
  } catch (err) {
    next(err);
  }
};


const confirmDeletePage = async (req, res) => {
  const token = req.query.token;
  if (typeof token !== "string" || token.length !== 64) {
    return res.status(400).send("Verification token is missing or invalid");
  }

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Delete Account</title>
      </head>
      <body>
        <h2>Delete Your Account?</h2>
        <p>this action can not be undone.</p>
        <form method="POST" action="/api/gdpr/confirm-delete">
          <input type="hidden" name="token" value="${escapeHtml(token)}">
          <button type="submit">Confirm deletion</button>
        </form>
        <a href="/">Cancel</a>
      </body>
    </html>
  `);
};

const confirmDelete = async(req, res, next)=>{
  try {
    await gdprService.confirmDelete(req.body.token);
    res.clearCookie("token", cookieOptions);
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Account Deleted</title>
        </head>
        <body>
          <h2>Account successfully deleted!</h2>
          <p>Your account and associated data have been deleted.</p>
          <a href="/">Return to home</a>
          <script>localStorage.removeItem("campuscart_has_session");</script>
        </body>
      </html>
    `);
  }
  catch(error)
  {
    if (error instanceof AppError && error.statusCode >= 400 && error.statusCode <500 ) {
      return res.status(error.statusCode).send(`
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Invalid Link</title>
          </head>
          <body>
            <h2>Something Went Wrong</h2>
            <p>${error.message}.</p>
            <a href="/">Return to home</a>
          </body>
        </html>
      `);
    }
    next(error);
  }
};



module.exports = {Exportdata, DeleteAccount, confirmDeletePage, confirmDelete};
