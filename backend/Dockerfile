FROM node:20-alpine

WORKDIR /app

# Install socat and netcat here so they are baked in and don't slow down startup
RUN apk add --no-cache socat netcat-openbsd

COPY package*.json ./
RUN npm ci 

COPY . .

# Generate the Prisma Client during Docker build.
# prisma.config.ts requires DATABASE_URL and DIRECT_URL to be defined,
# but `prisma generate` does not connect to the database.
# We use placeholder URLs to satisfy Prisma's configuration requirements.
# The real database URLs are provided through environment variables when
# the container starts, and migrations run against the live database
# in docker-entrypoint.sh
RUN DATABASE_URL="postgresql://placeholder:placeholder@db:5432/placeholder?schema=public"\
    DIRECT_URL="postgresql://placeholder:placeholder@localhost:5433/placeholder?schema=public"\
    ./node_modules/.bin/prisma generate

RUN chmod +x ./docker-entrypoint.sh

EXPOSE 3000 5556
ENTRYPOINT ["./docker-entrypoint.sh"]