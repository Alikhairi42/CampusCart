FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Prisma client is generated at build time; migrations run at container start
# (see docker-entrypoint.sh) so they always run against the live db container.
# `prisma generate` only needs DATABASE_URL to be a resolvable string (no live
# connection needed) — prisma.config.ts errors hard without one, so a build-time
# placeholder satisfies it. The real value comes from .env at container start.
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder"
RUN npx prisma generate

RUN chmod +x ./docker-entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./docker-entrypoint.sh"]