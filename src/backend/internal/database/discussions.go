package database

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
	"upstream-backend/internal/models"
)

func (db *Database) CreateDiscussion(discussion *models.Discussion) error {
	discussion.ID = uuid.New().String()
	discussion.CreatedAt = time.Now()
	discussion.UpdatedAt = time.Now()

	query := `
		INSERT INTO discussions (id, room_id, author_id, title, content, votes, reply_count, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`

	_, err := db.DB.Exec(query,
		discussion.ID,
		discussion.RoomID,
		discussion.AuthorID,
		discussion.Title,
		discussion.Content,
		discussion.Votes,
		discussion.ReplyCount,
		discussion.CreatedAt,
		discussion.UpdatedAt,
	)

	return err
}

func (db *Database) GetDiscussionByID(id string) (*models.Discussion, error) {
	discussion := &models.Discussion{}
	query := `
		SELECT d.id, d.room_id, d.author_id, d.title, d.content, d.votes, d.reply_count, d.created_at, d.updated_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at
		FROM discussions d
		LEFT JOIN users u ON d.author_id = u.id
		WHERE d.id = ?
	`

	var author models.User
	err := db.DB.QueryRow(query, id).Scan(
		&discussion.ID,
		&discussion.RoomID,
		&discussion.AuthorID,
		&discussion.Title,
		&discussion.Content,
		&discussion.Votes,
		&discussion.ReplyCount,
		&discussion.CreatedAt,
		&discussion.UpdatedAt,
		&author.ID,
		&author.Username,
		&author.Email,
		&author.Avatar,
		&author.CreatedAt,
		&author.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	discussion.Author = &author

	// Load replies
	replies, err := db.GetDiscussionReplies(id)
	if err != nil {
		return nil, err
	}
	discussion.Replies = replies

	return discussion, nil
}

func (db *Database) GetDiscussionsByRoom(roomID string) ([]*models.Discussion, error) {
	query := `
		SELECT d.id, d.room_id, d.author_id, d.title, d.content, d.votes, d.reply_count, d.created_at, d.updated_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at
		FROM discussions d
		LEFT JOIN users u ON d.author_id = u.id
		WHERE d.room_id = ?
		ORDER BY d.created_at DESC
	`

	rows, err := db.DB.Query(query, roomID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var discussions []*models.Discussion
	for rows.Next() {
		discussion := &models.Discussion{}
		author := &models.User{}

		err := rows.Scan(
			&discussion.ID,
			&discussion.RoomID,
			&discussion.AuthorID,
			&discussion.Title,
			&discussion.Content,
			&discussion.Votes,
			&discussion.ReplyCount,
			&discussion.CreatedAt,
			&discussion.UpdatedAt,
			&author.ID,
			&author.Username,
			&author.Email,
			&author.Avatar,
			&author.CreatedAt,
			&author.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		discussion.Author = author
		discussions = append(discussions, discussion)
	}

	return discussions, nil
}

func (db *Database) CreateDiscussionReply(reply *models.DiscussionReply) error {
	reply.ID = uuid.New().String()
	reply.CreatedAt = time.Now()
	reply.UpdatedAt = time.Now()

	query := `
		INSERT INTO discussion_replies (id, discussion_id, author_id, content, votes, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`

	_, err := db.DB.Exec(query,
		reply.ID,
		reply.DiscussionID,
		reply.AuthorID,
		reply.Content,
		reply.Votes,
		reply.CreatedAt,
		reply.UpdatedAt,
	)

	if err != nil {
		return err
	}

	// Update reply count
	_, err = db.DB.Exec(`
		UPDATE discussions 
		SET reply_count = reply_count + 1, updated_at = ?
		WHERE id = ?
	`, time.Now(), reply.DiscussionID)

	return err
}

func (db *Database) GetDiscussionReplies(discussionID string) ([]models.DiscussionReply, error) {
	query := `
		SELECT r.id, r.discussion_id, r.author_id, r.content, r.votes, r.created_at, r.updated_at,
		       u.id, u.username, u.email, u.avatar, u.created_at, u.updated_at
		FROM discussion_replies r
		LEFT JOIN users u ON r.author_id = u.id
		WHERE r.discussion_id = ?
		ORDER BY r.created_at ASC
	`

	rows, err := db.DB.Query(query, discussionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var replies []models.DiscussionReply
	for rows.Next() {
		reply := models.DiscussionReply{}
		author := &models.User{}

		err := rows.Scan(
			&reply.ID,
			&reply.DiscussionID,
			&reply.AuthorID,
			&reply.Content,
			&reply.Votes,
			&reply.CreatedAt,
			&reply.UpdatedAt,
			&author.ID,
			&author.Username,
			&author.Email,
			&author.Avatar,
			&author.CreatedAt,
			&author.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		reply.Author = author
		replies = append(replies, reply)
	}

	return replies, nil
}

func (db *Database) VoteDiscussion(discussionID string, userID string, voteType string) error {
	// Check if user already voted
	var existingVote sql.NullString
	err := db.DB.QueryRow(`
		SELECT vote_type FROM discussion_votes 
		WHERE discussion_id = ? AND user_id = ?
	`, discussionID, userID).Scan(&existingVote)

	tx, err := db.DB.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err == sql.ErrNoRows {
		// No existing vote, create new one
		_, err = tx.Exec(`
			INSERT INTO discussion_votes (discussion_id, user_id, vote_type)
			VALUES (?, ?, ?)
		`, discussionID, userID, voteType)

		if err != nil {
			return err
		}

		// Update discussion votes
		increment := 1
		if voteType == "down" {
			increment = -1
		}

		_, err = tx.Exec(`
			UPDATE discussions 
			SET votes = votes + ?, updated_at = ?
			WHERE id = ?
		`, increment, time.Now(), discussionID)

	} else if existingVote.Valid {
		// Update existing vote
		_, err = tx.Exec(`
			UPDATE discussion_votes 
			SET vote_type = ?
			WHERE discussion_id = ? AND user_id = ?
		`, voteType, discussionID, userID)

		if err != nil {
			return err
		}

		// Calculate vote change
		oldVote := existingVote.String
		var voteChange int
		if oldVote == "up" && voteType == "down" {
			voteChange = -2
		} else if oldVote == "down" && voteType == "up" {
			voteChange = 2
		}

		if voteChange != 0 {
			_, err = tx.Exec(`
				UPDATE discussions 
				SET votes = votes + ?, updated_at = ?
				WHERE id = ?
			`, voteChange, time.Now(), discussionID)
		}
	}

	if err != nil {
		return err
	}

	return tx.Commit()
}

func (db *Database) GetGlobalChatRooms() ([]*models.GlobalChatRoom, error) {
	query := `
		SELECT id, name, description, icon, member_count, created_at, updated_at
		FROM global_chat_rooms
		ORDER BY member_count DESC, name ASC
	`

	rows, err := db.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var rooms []*models.GlobalChatRoom
	for rows.Next() {
		room := &models.GlobalChatRoom{}
		err := rows.Scan(
			&room.ID,
			&room.Name,
			&room.Description,
			&room.Icon,
			&room.MemberCount,
			&room.CreatedAt,
			&room.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		rooms = append(rooms, room)
	}

	return rooms, nil
}
