const bcrypt = require("bcrypt");
const gdprService = require("../services/gdpr.service");

const Exportdata = async (req, res) => {
  try {
    const userId = req.user.userId;
    const fullData = await gdprService.fulldata(userId);

    if (!fullData) {
      return res.status(404).json({ 
        success: false, 
        error: { message: "User not found" } 
      });
    }

    return res.status(200).json({ 
      success: true, 
      data: fullData 
    });
  } catch (error) {
    console.error("GDPR Export Error:", error);
    return res.status(500).json({ 
      success: false, 
      error: { message: "Server error during export" } 
    });
  }
};

const DeleteAccount = async (req, res) => {
    try { 
        const userId = req.user.userId;
        const { password } = req.body;
        if (!password)
            return res.status(400).json({ success: false, message: "Password is required" });
        const hash = await gdprService.getPasswordHash(userId);
        if (!hash)
            return res.status(400).json({ success: false, message: "This account has no password set" });

        const match = await bcrypt.compare(password, hash);
        if (!match)
            return res.status(401).json({ success: false, message: "Incorrect password" });
        const userData = await gdprService.anonymizeUser(userId);
        if (!userData)
            return res.status(404).json({ success: false, message: "User not found or already deleted" });
        res.clearCookie("token"); // cleaar  the deleted user cookies 
        return res.status(200).json({ success: true, message: "Account deleted" });
    }
    catch(error){
        console.error("GDPR Delete Error:", error);
        res.status(500).json({ success: false, message: "Server error during Delete" });
    }
};

const GetConsent = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await gdprService.getConsent(userId);

        if (!user)
            return res.status(404).json({ success: false, message: "User not found" });

        return res.status(200).json({
            success: true,
            data: {
                consented: user.gdprConsentAt !== null,
                consentedAt: user.gdprConsentAt,
            },
        });
    }
    catch (error) {
        console.error("GDPR Consent Error:", error);
        res.status(500).json({ success: false, message: "Server error during consent lookup" });
    }
};

module.exports = { Exportdata, DeleteAccount, GetConsent };