const { z } = require("zod");

const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  
  username: z
      .string()
      .trim()
      .min(3, "Min 3 characters")
      .max(30, "Max 30 characters"),

  firstName: z
      .string()
      .trim()
      .min(2, "Min 2 characters")
      .max(50, "Max 50 characters"),

  lastName: z
      .string()
      .trim()
      .min(2, "Min 2 characters")
      .max(50, "Max 50 characters"),
  avatarUrl: z.string().url("Invalid URL format").or(z.literal("")).default(""),
  gdprConsent: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Privacy Policy to register" }),
  }),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password is required"),
});

const similar_product_params = z.object({
  productId: z.string().uuid("Invalid product id"),
});

const trending_query = z.object({
  limit: z.coerce.number().int().min(1).max(30).optional()
});

module.exports = { registerSchema, loginSchema ,similar_product_params, trending_query};