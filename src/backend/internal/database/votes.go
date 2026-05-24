package database

import (
	"database/sql"
	"fmt"
)

// CreateOrUpdateVote creates or updates a vote
func (d *Database) CreateOrUpdateVote(userID, targetID, targetType, voteType string) error {
	query := `
		INSERT INTO votes (user_id, target_id, target_type, vote_type)
		VALUES (?, ?, ?, ?)
		ON CONFLICT(user_id, target_id, target_type)
		DO UPDATE SET vote_type = ?
	`
	_, err := d.DB.Exec(query, userID, targetID, targetType, voteType, voteType)
	if err != nil {
		return fmt.Errorf("failed to create/update vote: %w", err)
	}
	return nil
}

// GetUserVote retrieves a user's vote on a target
func (d *Database) GetUserVote(userID, targetID, targetType string) (string, error) {
	query := `SELECT vote_type FROM votes WHERE user_id = ? AND target_id = ? AND target_type = ?`
	var voteType string
	err := d.DB.QueryRow(query, userID, targetID, targetType).Scan(&voteType)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", nil
		}
		return "", fmt.Errorf("failed to get user vote: %w", err)
	}
	return voteType, nil
}

// DeleteVote removes a vote
func (d *Database) DeleteVote(userID, targetID, targetType string) error {
	query := `DELETE FROM votes WHERE user_id = ? AND target_id = ? AND target_type = ?`
	_, err := d.DB.Exec(query, userID, targetID, targetType)
	if err != nil {
		return fmt.Errorf("failed to delete vote: %w", err)
	}
	return nil
}

// GetVoteCount retrieves the total vote count for a target
func (d *Database) GetVoteCount(targetID, targetType string) (int, error) {
	query := `
		SELECT COALESCE(SUM(CASE 
			WHEN vote_type = 'up' THEN 1 
			WHEN vote_type = 'down' THEN -1 
			ELSE 0 
		END), 0)
		FROM votes
		WHERE target_id = ? AND target_type = ?
	`
	var count int
	err := d.DB.QueryRow(query, targetID, targetType).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to get vote count: %w", err)
	}
	return count, nil
}
