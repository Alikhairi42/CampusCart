const { z } = require("zod");

//===============this is ali's part===========================================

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
  phone: z.string().trim().regex(/^\d+$/, "Invalid phone number").optional().or(z.literal("")),
  avatarUrl: z.string().url("Invalid URL format").or(z.literal("")).default(""),
  gdprConsent: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Privacy Policy to register" }),
  }),
});

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const verifyUuid = z.object({
  id: z.string().uuid(),
})

const updatePofile = z.object({

  campus: z.string().trim().toUpperCase().pipe(z.enum(["RABAT", "KHOURIBGA", "BENGUERIR", "TETOUAN"])).or(z.literal("")).optional(),
  phone: z.string().trim().max(15, "Phone number must be at most 15 characters")
  .min(10, "Phone number must be at least 10 characters")
  .regex(/^\d+$/,"Invalid phone number").or(z.literal("")).optional(),
  firstName: z.string().trim().min(2, "Min 2 characters").max(50, "Max 50 characters").optional(),
  lastName:  z.string().trim().min(2, "Min 2 characters").max(50, "Max 50 characters").optional(),
  avatarUrl: z.string().url("Invalid URL format").or(z.literal("")).default("").optional(),
  bio: z.string().trim().max(250, "Bio must be at most 250 characters").optional(),
  removeAvatar : z.union([z.boolean(), z.enum(["true", "false"])]).optional(),
  
})

const friendRequestSchema = z.object({
  userId: z.string().uuid("Invalid UUID"),
})

const friendRequestActionSchema = z.object({
  action: z.enum(["accept", "decline"]),
})

const twoFactorCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "2FA code must be 6 digits"),
})

const disableTwoFactorSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  code: z.string().regex(/^\d{6}$/, "2FA code must be 6 digits"),
})

module.exports = {
  registerSchema,
  loginSchema,
  verifyUuid,
  updatePofile,
  friendRequestSchema,
  friendRequestActionSchema,
  twoFactorCodeSchema,
  disableTwoFactorSchema,
};