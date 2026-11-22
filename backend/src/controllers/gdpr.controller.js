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
    const baseUrl = "https://localhost:8443";
    const result = await gdprService.RequestDeleteAccount(req.user.userId, req.body.password, baseUrl);
    res.status(200).json({ success: true, pendingConfirmation: true, data: result.message });
  } catch (err) {
    next(err);
  }
};

const ConfirmDeletePage = (req, res) => {
  const { token } = req.query;
  if (!token) return res.send("Missing token");

  res.send(`
    <h2>Delete your account?</h2>
    <p>This action cannot be undone.</p>
    <form method="POST" action="/api/gdpr/confirm-delete">
      <input type="hidden" name="token" value="${token}">
      <button type="submit">Confirm deletion</button>
    </form>
  `);
};

const ConfirmDelete = async (req, res, next) => {
  try {
    await gdprService.ConfirmDeleteAccount(req.body.token || req.query.token);

    res.clearCookie("token");
    res.send("<h2>Account successfully deleted!</h2><a href='/'>Return Home</a>");
  } catch (err) {
    res.status(err.statusCode || 400).send(
      `<h2>Deletion failed</h2><p>${err.message}</p>`
    );
  }
};


module.exports = { Exportdata, DeleteAccount, ConfirmDeletePage, ConfirmDelete };
