package database

import (
	"database/sql"
	"fmt"
	"upstream-backend/internal/models"
)

// GetAllRooms retrieves all rooms
func (d *Database) GetAllRooms() ([]*models.Room, error) {
	query := `
		SELECT r.id, r.name, r.slug, r.description, r.icon, r.color,
		       COALESCE(COUNT(DISTINCT p.id), 0) as post_count
		FROM rooms r
		LEFT JOIN posts p ON r.id = p.room_id
		GROUP BY r.id
		ORDER BY r.name
	`
	rows, err := d.DB.Query(query)
	if err != nil {
		return nil, fmt.Errorf("failed to query rooms: %w", err)
	}
	defer rows.Close()

	var rooms []*models.Room
	for rows.Next() {
		room := &models.Room{}
		err := rows.Scan(
			&room.ID,
			&room.Name,
			&room.Slug,
			&room.Description,
			&room.Icon,
			&room.Color,
			&room.PostCount,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan room: %w", err)
		}
		rooms = append(rooms, room)
	}

	return rooms, nil
}

// GetRoomByID retrieves a room by ID
func (d *Database) GetRoomByID(id string) (*models.Room, error) {
	query := `
		SELECT r.id, r.name, r.slug, r.description, r.icon, r.color,
		       COALESCE(COUNT(DISTINCT p.id), 0) as post_count
		FROM rooms r
		LEFT JOIN posts p ON r.id = p.room_id
		WHERE r.id = ?
		GROUP BY r.id
	`
	room := &models.Room{}
	err := d.DB.QueryRow(query, id).Scan(
		&room.ID,
		&room.Name,
		&room.Slug,
		&room.Description,
		&room.Icon,
		&room.Color,
		&room.PostCount,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get room: %w", err)
	}
	return room, nil
}
