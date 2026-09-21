FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Prisma client is generated at build time; migrations run at container start
# (see docker-entrypoint.sh) so they always run against the live db container.
RUN npx prisma generate || true

RUN chmod +x ./docker-entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./docker-entrypoint.sh"]