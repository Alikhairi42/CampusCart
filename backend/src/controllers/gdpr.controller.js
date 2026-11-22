const gdprService = require("../services/gdpr.service");


const Exportdata = async(req,res, next)=>{
    try
    {
        const userid = req.user.userId;
        const user_data = await gdprService.Exportdata(userid);
        res.setHeader("Content-type", "application/json");
        res.setHeader(
        "Content-Disposition",
        'attachment; filename="gdpr-export.json"');
        const json = JSON.stringify(user_data);
        res.status(200).send(json);
    }
    catch(error)
    {
        console.error("GDPR Export data Error:", error);
        next(error);

    }
}

const DeleteAccount = async (req,res, next)=>{
    const userid = req.user.userId;
    const password = req.body.password;
    // console.log(JSON.stringify(req.body));
    try {
        await gdprService.DeleteAccount(userid, password);
        res.clearCookie("token",{
        httpOnly: true,
        secure: true,
        path: "/",
    });
        res.status(200).json({
            success: true,
            data: "done deleting"
        });
        }
        catch(error)
    {
        next(error);

    }
}


module.exports = { Exportdata, DeleteAccount };