const { z } = require("zod");
//===============this is salah's part===========================================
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



const postProductSchema = z.object({
  title : z.string()
  .trim()
  .min(1, "Invalid Title")
  .max(120, "Invalid Title"),
price: z.string()
  .trim()
  .transform(Number)
  .pipe(
    z.number()
      .positive("Invalid price")
      .max(99999999.99, "Invalid price")
      .refine(
        (price) => Number(price.toFixed(2)) === price,
        "Use up to two decimal places",
      ),
  ),
  categoryId: z.string()
  .refine(
    v =>
      Number.isInteger(Number(v)) &&
      Number(v) > 0 &&
      Number(v) <= 2147483647,
    "Invalid category ID"
  )
  .transform(v => Number(v)),
  location : z.string()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(["RABAT",
      "KHOURIBGA",
      "BENGUERIR",
      "TETOUAN"])),
  description: z.string().optional()
})


module.exports = { getProductSchema, postProductSchema};
