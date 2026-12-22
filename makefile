include .env
export

.PHONY: certs up down logs build clean fclean ps re install \
        kibana-import elk-ilm elk-users restore elk-snapshots \
		backup ci demo demo-online demo-reset

certs:
	@test -f  nginx/certs/*.crt || sh nginx/certs/generate-certs.sh

up: certs
	docker compose up --build -d  --wait
	docker compose restart nginx

down:
	docker compose --profile elk down

logs:
	docker compose --profile elk logs -f
build:
	docker compose build

ps:
	docker compose --profile elk ps

ci: certs up

# Full reset: stop containers AND wipe the db volume
clean:
	docker compose --profile elk down

fclean:
	docker compose --profile elk down -v

re: clean up

install: certs
	docker compose --profile elk up -d --build --wait elasticsearch
	$(MAKE) elk-users
	$(MAKE) elk-snapshots 
	$(MAKE) elk-ilm
	docker compose --profile elk up -d --build --wait
	@echo "waiting for kibana..."
	@until curl -sfu "elastic:$(ELASTIC_PASSWORD)" http://127.0.0.1:5601/api/status -o /dev/null; do sleep 5; done
	$(MAKE) kibana-import
	docker compose restart nginx
	@echo "ready: https://localhost:8443"

kibana-import:
	curl -sf -X POST "http://127.0.0.1:5601/api/saved_objects/_import?overwrite=true" \
	  -u "elastic:$(ELASTIC_PASSWORD)" \
	  -H "kbn-xsrf: true" \
	  --form file=@monitoring/kibana/dashboards.ndjson
elk-ilm:
	curl -sf -X PUT "http://127.0.0.1:9200/_ilm/policy/logstash-policy" \
	  -u "elastic:$(ELASTIC_PASSWORD)" \
	  -H 'Content-Type: application/json' \
	  -d @monitoring/elasticsearch/ilm-policy.json
	curl -sf -X PUT "http://127.0.0.1:9200/_index_template/logstash" \
	  -u "elastic:$(ELASTIC_PASSWORD)" \
	  -H 'Content-Type: application/json' \
	  -d @monitoring/elasticsearch/index-template.json

elk-users:
	curl -sf -X POST "http://127.0.0.1:9200/_security/user/kibana_system/_password" \
	  -u "elastic:$(ELASTIC_PASSWORD)" -H 'Content-Type: application/json' \
	  -d '{"password":"$(KIBANA_PASSWORD)"}'
	curl -sf -X PUT "http://127.0.0.1:9200/_security/role/logstash_writer" \
	  -u "elastic:$(ELASTIC_PASSWORD)" -H 'Content-Type: application/json' \
	  -d '{"cluster":["manage_index_templates","monitor"],"indices":[{"names":["logstash-*"],"privileges":["write","create","create_index","view_index_metadata"]}]}'
	curl -sf -X POST "http://127.0.0.1:9200/_security/user/logstash_internal" \
	  -u "elastic:$(ELASTIC_PASSWORD)" -H 'Content-Type: application/json' \
	  -d '{"password":"$(LOGSTASH_PASSWORD)","roles":["logstash_writer"]}'

elk-snapshots:
	docker compose exec -u root elasticsearch chown -R 1000:0 /snapshots
	curl -sf -X PUT "http://127.0.0.1:9200/_snapshot/campuscart-backups" \
		-u "elastic:$(ELASTIC_PASSWORD)" -H 'Content-Type: application/json' \
		-d '{"type":"fs","settings":{"location":"/snapshots"}}'
	curl -sf -X PUT "http://127.0.0.1:9200/_slm/policy/logstash-snapshots" \
		-u "elastic:$(ELASTIC_PASSWORD)" -H 'Content-Type: application/json' \
		-d @monitoring/elasticsearch/slm-policy.json
backup:
	docker compose exec -T db pg_dump -U "$$POSTGRES_USER" -d "$$POSTGRES_DB" -F c > backups/manual-$$(date +%F-%H%M%S).dump
	@echo "wrote backups/manual-*.dump"
restore:
	@test -f "$(BACKUP_FILE)" || (echo "usage: make restore BACKUP_FILE=<file>"; exit 1)
	docker compose exec -T db pg_restore -U "$$POSTGRES_USER" -d "$$POSTGRES_DB" --clean --if-exists < $(BACKUP_FILE)
	@echo "restored from $(BACKUP_FILE)"

# Demo dataset (20+ users, test@gmail.com, friendships, listings with photos). Safe to re-run.
# The seed lives on the host in tmp/ but must run in the backend container (DB host "db"),
# so it is copied in first and pointed at the container's backend with BACKEND_DIR=/app.
DEMO_SEED = tmp/seed_defense_demo.js
DEMO_RUN  = docker compose cp $(DEMO_SEED) backend:/tmp/seed_defense_demo.js && \
            docker compose exec -e BACKEND_DIR=/app

demo: up
	$(DEMO_RUN) -T backend node /tmp/seed_defense_demo.js

# Same as demo, then keeps the "online" users online until Ctrl+C (needs a terminal)
demo-online:
	$(DEMO_RUN) backend node /tmp/seed_defense_demo.js --keep-online

demo-reset:
	$(DEMO_RUN) -T backend node /tmp/seed_defense_demo.js --reset
