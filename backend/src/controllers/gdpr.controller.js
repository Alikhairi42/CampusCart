const gdprService = require("../services/gdpr.service");

const Exportdata = async (req, res) =>{

    try{
        const userId = req.user.userId;
        const fullData = await gdprService.fulldata(userId)
        if(!fullData)
            return res.status(404).json({ success: false, message: "User not found" });
        res.status(200).json({ success: true, data: fullData });

    }catch(error){    console.error("GDPR Export Error:", error);
    res.status(500).json({ success: false, message: "Server error during export" });
  }
};


module.exports = {Exportdata};