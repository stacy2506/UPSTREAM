package database

import (
	"fmt"
	"upstream-backend/internal/models"
)

// CreateAnswer inserts a new answer
func (d *Database) CreateAnswer(answer *models.Answer) error {
	query := `
		INSERT INTO answers (id, post_id, author_id, content, votes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`
	_, err := d.DB.Exec(query,
		answer.ID,
		answer.PostID,
		answer.AuthorID,
		answer.Content,
		answer.Votes,
		answer.CreatedAt,
		answer.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to create answer: %w", err)
	}
	return nil
}

// GetAnswersByPostID retrieves all answers for a post
func (d *Database) GetAnswersByPostID(postID string) ([]*models.Answer, error) {
	query := `
		SELECT a.id, a.post_id, a.author_id, a.content, a.votes, a.created_at, a.updated_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at
		FROM answers a
		JOIN users u ON a.author_id = u.id
		WHERE a.post_id = ?
		ORDER BY a.created_at ASC
	`
	rows, err := d.DB.Query(query, postID)
	if err != nil {
		return nil, fmt.Errorf("failed to query answers: %w", err)
	}
	defer rows.Close()

	var answers []*models.Answer
	for rows.Next() {
		answer := &models.Answer{Author: &models.User{}}
		err := rows.Scan(
			&answer.ID,
			&answer.PostID,
			&answer.AuthorID,
			&answer.Content,
			&answer.Votes,
			&answer.CreatedAt,
			&answer.UpdatedAt,
			&answer.Author.ID,
			&answer.Author.Username,
			&answer.Author.Email,
			&answer.Author.Avatar,
			&answer.Author.CreatedAt,
			&answer.Author.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan answer: %w", err)
		}
		answers = append(answers, answer)
	}

	return answers, nil
}

// UpdateAnswerVotes updates answer vote count
func (d *Database) UpdateAnswerVotes(answerID string, votes int) error {
	query := `UPDATE answers SET votes = ? WHERE id = ?`
	_, err := d.DB.Exec(query, votes, answerID)
	if err != nil {
		return fmt.Errorf("failed to update answer votes: %w", err)
	}
	return nil
}
