package api

import "upstream-backend/internal/database"

// Global database instance
var DB *database.Database

// SetDatabase sets the global database instance
func SetDatabase(db *database.Database) {
	DB = db
}
