package config

import (
	"os"
	"strings"

	"github.com/joho/godotenv"
	log "github.com/sirupsen/logrus"
)

type Config struct {
	Environment    string
	Port           string
	LogLevel       string
	AllowedOrigins []string
	JWTSecret      string
	DatabasePath   string
	UploadPath     string
	MaxUploadSize  int64 // in bytes
}

func Load() *Config {
	// Load .env file if it exists
	if err := godotenv.Load(); err != nil {
		log.Warn("No .env file found, using environment variables")
	}

	cfg := &Config{
		Environment:    getEnv("ENVIRONMENT", "development"),
		Port:           getEnv("PORT", "8080"),
		LogLevel:       getEnv("LOG_LEVEL", "info"),
		AllowedOrigins: parseOrigins(getEnv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000")),
		JWTSecret:      getEnv("JWT_SECRET", "your-secret-key-change-in-production"),
		DatabasePath:   getEnv("DATABASE_PATH", "./chat.db?_journal_mode=WAL&_busy_timeout=5000&_synchronous=NORMAL"),
		UploadPath:     getEnv("UPLOAD_PATH", "./uploads"),
		MaxUploadSize:  5 * 1024 * 1024, // 5MB default
	}

	// Validate critical config
	if cfg.Environment == "production" && cfg.JWTSecret == "your-secret-key-change-in-production" {
		log.Fatal("JWT_SECRET must be set in production environment")
	}

	return cfg
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

func parseOrigins(origins string) []string {
	if origins == "" {
		return []string{"*"}
	}
	return strings.Split(origins, ",")
}