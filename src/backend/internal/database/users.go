package database

import (
	"database/sql"
	"fmt"
	"upstream-backend/internal/models"
)

// CreateUser inserts a new user into the database
func (d *Database) CreateUser(user *models.User) error {
	query := `
		INSERT INTO users (id, username, email, password_hash, avatar, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`
	_, err := d.DB.Exec(query,
		user.ID,
		user.Username,
		user.Email,
		user.PasswordHash,
		user.Avatar,
		user.CreatedAt,
		user.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to create user: %w", err)
	}
	return nil
}

// GetUserByEmail retrieves a user by email
func (d *Database) GetUserByEmail(email string) (*models.User, error) {
	query := `
		SELECT id, username, email, password_hash, avatar, created_at, updated_at
		FROM users
		WHERE email = ?
	`
	user := &models.User{}
	err := d.DB.QueryRow(query, email).Scan(
		&user.ID,
		&user.Username,
		&user.Email,
		&user.PasswordHash,
		&user.Avatar,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get user by email: %w", err)
	}
	return user, nil
}

// GetUserByID retrieves a user by ID
func (d *Database) GetUserByID(id string) (*models.User, error) {
	query := `
		SELECT id, username, email, password_hash, avatar, created_at, updated_at
		FROM users
		WHERE id = ?
	`
	user := &models.User{}
	err := d.DB.QueryRow(query, id).Scan(
		&user.ID,
		&user.Username,
		&user.Email,
		&user.PasswordHash,
		&user.Avatar,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get user by ID: %w", err)
	}
	return user, nil
}

// UpdateUser updates user information
func (d *Database) UpdateUser(user *models.User) error {
	query := `
		UPDATE users
		SET username = ?, avatar = ?, updated_at = ?
		WHERE id = ?
	`
	_, err := d.DB.Exec(query, user.Username, user.Avatar, user.UpdatedAt, user.ID)
	if err != nil {
		return fmt.Errorf("failed to update user: %w", err)
	}
	return nil
}

// GetUserByUsername retrieves a user by username
func (d *Database) GetUserByUsername(username string) (*models.User, error) {
	query := `
		SELECT id, username, email, password_hash, avatar, created_at, updated_at
		FROM users
		WHERE username = ?
	`
	user := &models.User{}
	err := d.DB.QueryRow(query, username).Scan(
		&user.ID,
		&user.Username,
		&user.Email,
		&user.PasswordHash,
		&user.Avatar,
		&user.CreatedAt,
		&user.UpdatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get user by username: %w", err)
	}
	return user, nil
}
