.PHONY: dev up up-prod down

dev:
	npm run dev

up:
	docker compose up --build

up-prod:
	docker compose up --build -d

down:
	docker compose down
