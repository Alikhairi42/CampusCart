const express = require("express");
const { verifyToken } = require("../middleware/auth");
const { setUserPresence } = require("../services/presence.service");
//===============this is salah's part and ali's part===========================================
const router = express.Router();

const heartbeat = async (req, res, next) => {
  try {
    await setUserPresence(req.user.userId, true);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
};

router.post("/heartbeat", verifyToken, heartbeat);

module.exports = router;
