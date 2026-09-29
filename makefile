DB_HOST=localhost
DB_PORT=5433
DB_USER=market
DB_NAME=marketplace
BACKUP_FILE=backend/backup/marketplace-data.backup
DB_PASSWORD=market


.PHONY: certs up down logs build seed clean ps re

certs:
	sh nginx/certs/generate-certs.sh

up:
	docker compose up --build -d

down:
	docker compose down

logs:
	docker compose logs -f

build:
	docker compose build

seed:
	docker compose exec backend node prisma/seed.js

ps:
	docker compose ps

# Full reset: stop containers AND wipe the db volume
clean:
	docker compose down

fclean:
	docker compose down -v

re: clean up




backup:
	PGPASSWORD="$(DB_PASSWORD)" pg_dump -h localhost -p $(DB_PORT) -U $(DB_USER) -d $(DB_NAME) --data-only -F c -f $(BACKUP_FILE)

restore:
	PGPASSWORD="$(DB_PASSWORD)" pg_restore  -h localhost  -p $(DB_PORT)  -U $(DB_USER)  -d $(DB_NAME)  --data-only $(BACKUP_FILE)