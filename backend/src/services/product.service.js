const { z } = require("zod");
const prisma = require("../config/prisma");

const positiveInteger = (fallback, maximum) => z.string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .refine(value => Number.isSafeInteger(value) && value <= maximum)
  .default(fallback);

const querySchema = z.object({
  type: z.enum(["ITEM", "SERVICE"]).optional(),
  page: positiveInteger(1, Number.MAX_SAFE_INTEGER),
  limit: positiveInteger(12, 100),
}).strict();

const invalidQuery = () => Object.assign(
  new Error("Omit type for all products, or use ITEM/SERVICE; page must be a positive integer and limit must be 1–100"),
  { statusCode: 400, code: "VALIDATION_ERROR" }
);

const getProducts = async (query) => {
  const parsed = querySchema.safeParse(query);
  if (!parsed.success) throw invalidQuery();
  const { type, page, limit } = parsed.data;
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip)) throw invalidQuery();

  const where = {
    status: "ACTIVE",
    seller: { isDeleted: false },
    ...(type ? { type } : {}),
  };

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: limit,
      select: {
        id: true, title: true, description: true, price: true,
        type: true, condition: true, status: true, location: true,
        viewsCount: true, createdAt: true,
        category: { select: { id: true, name: true, slug: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }, { id: "asc" }],
          select: { id: true, url: true, isPrimary: true },
        },
        seller: { select: {
          id: true, username: true, firstName: true, lastName: true,
          avatarUrl: true, campus: true,
        } },
      },
    }),
    prisma.product.count({ where }),
  ], { isolationLevel: "RepeatableRead" });

  return {
    items: products.map(product => ({
      ...product,
      price: Number(product.price),
      primaryImage: product.images[0]?.url || null,
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = { getProducts };
