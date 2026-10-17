FROM node:20-alpine

WORKDIR /app

# Install socat and netcat here so they are baked in and don't slow down startup
RUN apk add --no-cache socat netcat-openbsd

COPY package*.json ./
RUN npm ci 

COPY . .

# Prisma client is generated at build time; migrations run at container start
# (see docker-entrypoint.sh) so they always run against the live db container.
# `prisma generate` only needs DATABASE_URL to be a resolvable string (no live
# connection needed) — prisma.config.ts errors hard without one, so a build-time
# placeholder satisfies it. The real value comes from .env at container start.
RUN DATABASE_URL="postgresql://placeholder:placeholder@db:5432/placeholder?schema=public"\
    DIRECT_URL="postgresql://placeholder:placeholder@localhost:5433/placeholder?schema=public"\
    ./node_modules/.bin/prisma generate

RUN chmod +x ./docker-entrypoint.sh

EXPOSE 3000 5556
ENTRYPOINT ["./docker-entrypoint.sh"]