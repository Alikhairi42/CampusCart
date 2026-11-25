const { Campus } = require("@prisma/client");
const {z} = require("zod");
const { category } = require("../config/prisma");

const getProductSchema = z.object({
  campus: z.string()
    .default("ALL")
    .transform((v)=> v.toUpperCase())
    .pipe(z.enum(["ALL", "RABAT", "KHOURIBGA", "BENGUERIR", "TETOUAN"])),

  categoryId: z.string()
    .default("ALL")
    .transform(v => v.toUpperCase())
    .pipe(z.string().refine(
     (v) => v === "ALL" || (
        Number.isInteger(Number(v)) &&
        Number(v) > 0 &&
        Number(v) <= 2147483647
      ),
      "Invalid category ID"
    )),

  search: z.string().optional(),

  sort: z.enum(["Default", "price_asc", "price_desc"]).default("Default"),

  page: z.coerce.number().int().positive().default(1)

}).strict();

module.exports = { getProductSchema };
