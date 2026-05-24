package database

import (
	"database/sql"
	"fmt"
	"time"

	_ "github.com/mattn/go-sqlite3"
	log "github.com/sirupsen/logrus"
)

type Database struct {
	DB *sql.DB
}

// New creates a new database connection
func New(dbPath string) (*Database, error) {
	db, err := sql.Open("sqlite3", dbPath)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	// Set connection pool settings
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(5 * time.Minute)

	// Test the connection
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	database := &Database{DB: db}

	// Initialize schema
	if err := database.InitSchema(); err != nil {
		return nil, fmt.Errorf("failed to initialize schema: %w", err)
	}

	log.Info("Database initialized successfully")
	return database, nil
}

// InitSchema creates all required tables
func (d *Database) InitSchema() error {
	schema := `
	-- Users table
	CREATE TABLE IF NOT EXISTS users (
		id TEXT PRIMARY KEY,
		username TEXT UNIQUE NOT NULL,
		email TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		avatar TEXT DEFAULT '',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
	CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

	-- Rooms table (STEM subjects)
	CREATE TABLE IF NOT EXISTS rooms (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		slug TEXT UNIQUE NOT NULL,
		description TEXT NOT NULL,
		icon TEXT NOT NULL,
		color TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	-- Posts table
	CREATE TABLE IF NOT EXISTS posts (
		id TEXT PRIMARY KEY,
		room_id TEXT NOT NULL,
		author_id TEXT NOT NULL,
		title TEXT NOT NULL,
		content TEXT NOT NULL,
		images TEXT DEFAULT '[]',
		votes INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
		FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
	);

	CREATE INDEX IF NOT EXISTS idx_posts_room_id ON posts(room_id);
	CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
	CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

	-- Answers table
	CREATE TABLE IF NOT EXISTS answers (
		id TEXT PRIMARY KEY,
		post_id TEXT NOT NULL,
		author_id TEXT NOT NULL,
		content TEXT NOT NULL,
		votes INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
		FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
	);

	CREATE INDEX IF NOT EXISTS idx_answers_post_id ON answers(post_id);
	CREATE INDEX IF NOT EXISTS idx_answers_author_id ON answers(author_id);

	-- Chat messages table
	CREATE TABLE IF NOT EXISTS chat_messages (
		id TEXT PRIMARY KEY,
		room_id TEXT NOT NULL,
		author_id TEXT NOT NULL,
		content TEXT NOT NULL,
		reply_to TEXT DEFAULT '',
		gif_url TEXT DEFAULT '',
		type TEXT DEFAULT 'text',
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
		FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
	);

	CREATE INDEX IF NOT EXISTS idx_chat_messages_room_id ON chat_messages(room_id);
	CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at DESC);

	-- Votes table (track user votes on posts/answers)
	CREATE TABLE IF NOT EXISTS votes (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		user_id TEXT NOT NULL,
		target_id TEXT NOT NULL,
		target_type TEXT NOT NULL CHECK(target_type IN ('post', 'answer')),
		vote_type TEXT NOT NULL CHECK(vote_type IN ('up', 'down')),
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		UNIQUE(user_id, target_id, target_type),
		FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
	);

	CREATE INDEX IF NOT EXISTS idx_votes_target ON votes(target_id, target_type);
	`

	if _, err := d.DB.Exec(schema); err != nil {
		return fmt.Errorf("failed to execute schema: %w", err)
	}

	// Seed default rooms if they don't exist
	if err := d.SeedRooms(); err != nil {
		return fmt.Errorf("failed to seed rooms: %w", err)
	}

	return nil
}

// SeedRooms inserts the default STEM rooms
func (d *Database) SeedRooms() error {
	rooms := []struct {
		ID          string
		Name        string
		Slug        string
		Description string
		Icon        string
		Color       string
	}{
		{
			ID:          "cs",
			Name:        "Computer Science",
			Slug:        "computer-science",
			Description: "Algorithms, data structures, programming languages, software engineering, and computational theory.",
			Icon:        "💻",
			Color:       "#6B7280",
		},
		{
			ID:          "eng",
			Name:        "Engineering",
			Slug:        "engineering",
			Description: "Mechanical, electrical, civil engineering, robotics, and innovative design solutions.",
			Icon:        "⚙️",
			Color:       "#6B7280",
		},
		{
			ID:          "chem",
			Name:        "Chemistry",
			Slug:        "chemistry",
			Description: "Organic chemistry, biochemistry, molecular structures, and chemical reactions.",
			Icon:        "⚗️",
			Color:       "#6B7280",
		},
		{
			ID:          "math",
			Name:        "Mathematics",
			Slug:        "mathematics",
			Description: "Calculus, algebra, geometry, statistics, number theory, and mathematical proofs.",
			Icon:        "∫",
			Color:       "#6B7280",
		},
		{
			ID:          "phys",
			Name:        "Physics",
			Slug:        "physics",
			Description: "Classical mechanics, quantum physics, thermodynamics, relativity, and astrophysics.",
			Icon:        "🔬",
			Color:       "#6B7280",
		},
		{
			ID:          "bio",
			Name:        "Biology",
			Slug:        "biology",
			Description: "Cell biology, genetics, evolution, ecology, and life sciences research.",
			Icon:        "🧬",
			Color:       "#6B7280",
		},
	}

	for _, room := range rooms {
		_, err := d.DB.Exec(`
			INSERT OR IGNORE INTO rooms (id, name, slug, description, icon, color)
			VALUES (?, ?, ?, ?, ?, ?)
		`, room.ID, room.Name, room.Slug, room.Description, room.Icon, room.Color)

		if err != nil {
			return fmt.Errorf("failed to seed room %s: %w", room.ID, err)
		}
	}

	log.Info("Seeded default STEM rooms")
	return nil
}

// Close closes the database connection
func (d *Database) Close() error {
	return d.DB.Close()
}
