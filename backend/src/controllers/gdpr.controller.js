const gdprService = require("../services/gdpr.service");
const AppError = require("../utils/AppError");

const cookieOptions = {
  httpOnly: true,
  secure: true,
  path: "/",
};

const getPublicBaseUrl = () => {
  const configuredUrl = process.env.PUBLIC_BASE_URL;
  if (!configuredUrl) {
    throw new AppError("PUBLIC_BASE_URL is not configured", 500, "CONFIGURATION_ERROR");
  }

  let url;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new AppError("PUBLIC_BASE_URL must be a valid HTTP(S) URL", 500, "CONFIGURATION_ERROR");
  }

  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new AppError("PUBLIC_BASE_URL must be a valid HTTP(S) URL", 500, "CONFIGURATION_ERROR");
  }

  return url.origin;
};

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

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
    const baseUrl = getPublicBaseUrl();
    const result = await gdprService.RequestDeleteAccount(req.user.userId, req.body.password, baseUrl);
    res.status(200).json({ success: true, pendingConfirmation: true, data: result.message });
  } catch (err) {
    next(err);
  }
};


const confirmDeletePage = async(req, res) =>{
  const token = req.query.token;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return res.status(400).send("Verification token is missing or invalid");
  }

  res.set("Cache-Control", "no-store");
  res.type("html").send(`
    <h2>Delete Your Account?</h2>
    <p>this action can not be undone.</p>
    <form method="POST" action="/api/gdpr/confirm-delete">
      <input type="hidden" name="token" value="${escapeHtml(token)}">
      <button type="submit">Confirm deletion</button>
    </form>
    <a href="/">Cancel</a>
  `);
};

const confirmDelete = async(req, res, next)=>{
  try {
    await gdprService.confirmDelete(req.body.token);
    res.clearCookie("token", cookieOptions);
    res.clearCookie("2fa_token", cookieOptions);
    res.send(`
      <h2>Account successfully deleted!</h2>
      <a href='/'>Return Home</a>
    `);
  }
  catch(error)
  {
    next(error);
  }
};

module.exports = {Exportdata, DeleteAccount, confirmDeletePage, confirmDelete};

