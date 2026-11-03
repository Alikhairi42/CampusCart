const { success } = require("zod");
const {getCategory} = require("../services/category.service");
const { da } = require("zod/v4/locales");

const categories = async (req, res, next)=>
{
    try
    {
        const category = await getCategory();
        return res.status(200).json({
            success: true,
            data : {category},
        }
        )
    }
    catch(error)
    {
        console.log("get Category error" + error);
        next(error);
    }
}

module.exports = categories;