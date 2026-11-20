// const express = require("express");
// const router = express.Router();
// const gdprController = require("../controllers/gdpr.controller");
// // const {Exportdata} = require("../controllers/gdpr.controller");
// const {verifyToken} = require("../middleware/auth");

// router.get("/export", verifyToken, gdprController.Exportdata);
// router.delete("/delete", verifyToken, gdprController.DeleteAccount);
// router.get("/consent", verifyToken, gdprController.GetConsent);
// module.exports = router;



const express = require("express");
const router = express.Router();
const {verifyToken} = require("../middleware/auth");
const gdprController = require("../controllers/gdpr.controller");

router.get("/consent", verifyToken, gdprController.GetConsent);
router.get("/export", verifyToken, gdprController.Exportdata);


module.exports = router;