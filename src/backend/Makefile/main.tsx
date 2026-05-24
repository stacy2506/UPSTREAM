.PHONY: run build test clean docker-up docker-down install

# Run the application
run:
	go run cmd/server/main.go

# Build the application
build:
	go build -o bin/server cmd/server/main.go

# Run tests
test:
	go test -v ./...

# Clean build artifacts
clean:
	rm -rf bin/
	rm -rf uploads/*

# Install dependencies
install:
	go mod download
	go mod tidy

# Start Docker services
docker-up:
	docker-compose up -d

# Stop Docker services
docker-down:
	docker-compose down

# View logs
logs:
	docker-compose logs -f app

# Database migration (placeholder - implement when you add migrations)
migrate-up:
	@echo "Add your migration tool command here"

migrate-down:
	@echo "Add your migration tool command here"
