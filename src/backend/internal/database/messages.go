package database

import (
	"fmt"
	"upstream-backend/internal/models"
)

// CreateChatMessage inserts a new chat message
func (d *Database) CreateChatMessage(msg *models.ChatMessage) error {
	query := `
		INSERT INTO chat_messages (id, room_id, author_id, content, reply_to, gif_url, type, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := d.DB.Exec(query,
		msg.ID,
		msg.RoomID,
		msg.AuthorID,
		msg.Content,
		msg.ReplyTo,
		msg.GifURL,
		msg.Type,
		msg.CreatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to create chat message: %w", err)
	}
	return nil
}

// GetChatMessages retrieves recent chat messages for a room
func (d *Database) GetChatMessages(roomID string, limit int) ([]*models.ChatMessage, error) {
	query := `
		SELECT m.id, m.room_id, m.author_id, m.content, m.reply_to, m.gif_url, m.type, m.created_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at
		FROM chat_messages m
		JOIN users u ON m.author_id = u.id
		WHERE m.room_id = ?
		ORDER BY m.created_at DESC
		LIMIT ?
	`
	rows, err := d.DB.Query(query, roomID, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to query chat messages: %w", err)
	}
	defer rows.Close()

	var messages []*models.ChatMessage
	for rows.Next() {
		msg := &models.ChatMessage{Author: &models.User{}}
		err := rows.Scan(
			&msg.ID,
			&msg.RoomID,
			&msg.AuthorID,
			&msg.Content,
			&msg.ReplyTo,
			&msg.GifURL,
			&msg.Type,
			&msg.CreatedAt,
			&msg.Author.ID,
			&msg.Author.Username,
			&msg.Author.Email,
			&msg.Author.Avatar,
			&msg.Author.CreatedAt,
			&msg.Author.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan chat message: %w", err)
		}
		messages = append(messages, msg)
	}

	// Reverse to get chronological order
	for i, j := 0, len(messages)-1; i < j; i, j = i+1, j-1 {
		messages[i], messages[j] = messages[j], messages[i]
	}

	return messages, nil
}
