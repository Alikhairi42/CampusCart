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