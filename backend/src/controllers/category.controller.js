//===============this is salah's part===========================================
const {getCategory} = require("../services/category.service");

const category = async (req, res, next)=>
{
    try
    {
        const category = await getCategory();
        return res.status(200).json({
            success: true,
            data : category,
        }
        )
    }
    catch(error)
    {
        console.error("get Category error" + error);
        next(error);
    }
}

module.exports = category;