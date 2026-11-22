const gdprService = require("../services/gdpr.service");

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
    const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
    const baseUrl = process.env.FRONTEND_URL || `${proto}://${host}`;

    const result = await gdprService.RequestDeleteAccount(req.user.userId, req.body.password, baseUrl);
    res.status(200).json({ success: true, pendingConfirmation: true, data: result.message });
  } catch (err) {
    next(err);
  }
};

const ConfirmDeletePage = (req, res) => {
  const token = req.query.token;
  if (!token) return res.status(400).send("Missing token");

  res.type("html").send(`
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"><title>Delete Account</title></head>
    <body style="font-family:sans-serif;text-align:center;padding:50px;">
      <h2 style="color:#dc2626;">Delete your account?</h2>
      <p>This action is permanent and cannot be undone.</p>
      <form method="POST" action="/api/gdpr/confirm-delete">
        <input type="hidden" name="token" value="${token.replace(/[^a-zA-Z0-9._-]/g, "")}">
        <button type="submit" style="background:#dc2626;color:white;border:none;padding:12px 24px;border-radius:5px;cursor:pointer;font-size:16px;">Confirm deletion</button>
      </form>
    </body>
    </html>
  `);
};

const ConfirmDelete = async (req, res, next) => {
  try {
    const token = req.body?.token || req.query?.token;
    await gdprService.ConfirmDeleteAccount(token);

    res.clearCookie("token", { httpOnly: true, secure: true, path: "/" });

    if (req.headers.accept?.includes("text/html") || req.is("application/x-www-form-urlencoded")) {
      return res.status(200).send(`
        <div style="font-family:sans-serif;text-align:center;padding:50px;">
          <h1 style="color:#dc2626;">Account Permanently Deleted</h1>
          <p>Your CampusCart account has been erased per GDPR Article 17.</p>
          <a href="/">Return Home</a>
        </div>
      `);
    }

    res.status(200).json({ success: true, data: "done deleting" });
  } catch (err) {
    if (req.headers.accept?.includes("text/html") || req.is("application/x-www-form-urlencoded")) {
      return res.status(err.statusCode || 400).send(`
        <div style="font-family:sans-serif;text-align:center;padding:50px;">
          <h1 style="color:#dc2626;">Deletion Failed</h1>
          <p>${err.message}</p>
          <a href="/">Return Home</a>
        </div>
      `);
    }
    next(err);
  }
};

module.exports = { Exportdata, DeleteAccount, ConfirmDeletePage, ConfirmDelete };
