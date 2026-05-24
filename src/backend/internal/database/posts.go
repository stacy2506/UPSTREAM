package database

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"upstream-backend/internal/models"
)

// CreatePost inserts a new post
func (d *Database) CreatePost(post *models.Post) error {
	images, _ := json.Marshal(post.Images)
	query := `
		INSERT INTO posts (id, room_id, author_id, title, content, images, votes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`
	_, err := d.DB.Exec(query,
		post.ID,
		post.RoomID,
		post.AuthorID,
		post.Title,
		post.Content,
		string(images),
		post.Votes,
		post.CreatedAt,
		post.UpdatedAt,
	)
	if err != nil {
		return fmt.Errorf("failed to create post: %w", err)
	}
	return nil
}

// GetPostByID retrieves a post by ID with author and answers
func (d *Database) GetPostByID(id string) (*models.Post, error) {
	query := `
		SELECT p.id, p.room_id, p.author_id, p.title, p.content, p.images, p.votes, 
		       p.created_at, p.updated_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at
		FROM posts p
		JOIN users u ON p.author_id = u.id
		WHERE p.id = ?
	`
	post := &models.Post{Author: &models.User{}}
	var imagesJSON string

	err := d.DB.QueryRow(query, id).Scan(
		&post.ID,
		&post.RoomID,
		&post.AuthorID,
		&post.Title,
		&post.Content,
		&imagesJSON,
		&post.Votes,
		&post.CreatedAt,
		&post.UpdatedAt,
		&post.Author.ID,
		&post.Author.Username,
		&post.Author.Email,
		&post.Author.Avatar,
		&post.Author.CreatedAt,
		&post.Author.UpdatedAt,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get post: %w", err)
	}

	// Parse images JSON
	json.Unmarshal([]byte(imagesJSON), &post.Images)

	// Get answers
	answers, err := d.GetAnswersByPostID(post.ID)
	if err != nil {
		return nil, err
	}
	post.Answers = answers
	post.AnswerCount = len(answers)

	return post, nil
}

// GetPostsByRoomID retrieves all posts in a room
func (d *Database) GetPostsByRoomID(roomID string) ([]*models.Post, error) {
	query := `
		SELECT p.id, p.room_id, p.author_id, p.title, p.content, p.images, p.votes,
		       p.created_at, p.updated_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at,
		       COALESCE(COUNT(DISTINCT a.id), 0) as answer_count
		FROM posts p
		JOIN users u ON p.author_id = u.id
		LEFT JOIN answers a ON p.id = a.post_id
		WHERE p.room_id = ?
		GROUP BY p.id
		ORDER BY p.created_at DESC
	`
	rows, err := d.DB.Query(query, roomID)
	if err != nil {
		return nil, fmt.Errorf("failed to query posts: %w", err)
	}
	defer rows.Close()

	var posts []*models.Post
	for rows.Next() {
		post := &models.Post{Author: &models.User{}}
		var imagesJSON string

		err := rows.Scan(
			&post.ID,
			&post.RoomID,
			&post.AuthorID,
			&post.Title,
			&post.Content,
			&imagesJSON,
			&post.Votes,
			&post.CreatedAt,
			&post.UpdatedAt,
			&post.Author.ID,
			&post.Author.Username,
			&post.Author.Email,
			&post.Author.Avatar,
			&post.Author.CreatedAt,
			&post.Author.UpdatedAt,
			&post.AnswerCount,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan post: %w", err)
		}

		json.Unmarshal([]byte(imagesJSON), &post.Images)
		posts = append(posts, post)
	}

	return posts, nil
}

// UpdatePostVotes updates post vote count
func (d *Database) UpdatePostVotes(postID string, votes int) error {
	query := `UPDATE posts SET votes = ? WHERE id = ?`
	_, err := d.DB.Exec(query, votes, postID)
	if err != nil {
		return fmt.Errorf("failed to update post votes: %w", err)
	}
	return nil
}
