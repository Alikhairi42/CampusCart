const express = require("express");
const router = express.Router();
const friendController = require("../controllers/friend.controller");
const { verifyToken } = require("../middleware/auth");
const validate = require("../middleware/validate");
const verify = require("../validators/auth.validator");

//===============this is ali's part===========================================

router.post("/requester", verifyToken, validate(verify.friendRequestSchema, "body"), friendController.sendRequest);
router.put("/requester/:id", verifyToken, validate(verify.verifyUuid, "params"), friendController.accept_Or_decline);
router.get("/requests",verifyToken, friendController.allrequest);
router.get("/me/friends",verifyToken, friendController.getFriend);
module.exports = router;