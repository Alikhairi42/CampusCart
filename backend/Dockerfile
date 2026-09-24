FROM node:20-alpine

WORKDIR /app

# Install socat and netcat here so they are baked in and don't slow down startup
RUN apk add --no-cache socat netcat-openbsd

COPY package*.json ./
RUN npm install --omit=dev

COPY . .
RUN npx prisma generate || true

RUN chmod +x ./docker-entrypoint.sh

EXPOSE 3000 5556
ENTRYPOINT ["./docker-entrypoint.sh"]