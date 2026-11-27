const express = require("express");
const router = express.Router();
const friendController = require("../controllers/friend.controller");
const { verifyToken } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  verifyUuid,
  friendRequestSchema,
  friendRequestActionSchema,
} = require("../validators/auth.validator");

//===============this is ali's part===========================================

router.post("/requests", verifyToken, validate(friendRequestSchema, "body"), friendController.sendRequest);
router.put("/requests/:id", verifyToken, validate(verifyUuid, "params"), validate(friendRequestActionSchema, "body"), friendController.accept_Or_decline);
router.get("/requests", verifyToken, friendController.allrequest);
router.get("/", verifyToken, friendController.getFriend);
router.delete("/:id", verifyToken, validate(verifyUuid, "params"), friendController.removeFriend);
router.get("/checkisfriend/:id", verifyToken,validate(friendRequestActionSchema, "body"), friendController.checkisfrinds)
module.exports = router;