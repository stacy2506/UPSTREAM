package models

import "time"

type Discussion struct {
	ID          string    `json:"id"`
	RoomID      string    `json:"roomId"`
	AuthorID    string    `json:"authorId"`
	Author      *User     `json:"author,omitempty"`
	Title       string    `json:"title"`
	Content     string    `json:"content"`
	Votes       int       `json:"votes"`
	ReplyCount  int       `json:"replyCount"`
	Replies     []DiscussionReply `json:"replies,omitempty"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type DiscussionReply struct {
	ID           string    `json:"id"`
	DiscussionID string    `json:"discussionId"`
	AuthorID     string    `json:"authorId"`
	Author       *User     `json:"author,omitempty"`
	Content      string    `json:"content"`
	Votes        int       `json:"votes"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type CreateDiscussionRequest struct {
	RoomID  string `json:"roomId" binding:"required"`
	Title   string `json:"title" binding:"required,min=5,max=200"`
	Content string `json:"content" binding:"required,min=10"`
}

type CreateDiscussionReplyRequest struct {
	Content string `json:"content" binding:"required,min=1"`
}

type GlobalChatRoom struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Icon        string    `json:"icon"`
	MemberCount int       `json:"memberCount"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}
