package models

import "time"

type Post struct {
	ID         string    `json:"id"`
	RoomID     string    `json:"roomId"`
	AuthorID   string    `json:"authorId"`
	Author     *User     `json:"author,omitempty"`
	Title      string    `json:"title"`
	Content    string    `json:"content"`
	Images     []string  `json:"images"`
	Votes      int       `json:"votes"`
	AnswerCount int      `json:"answerCount"`
	Answers    []Answer  `json:"answers,omitempty"`
	CreatedAt  time.Time `json:"createdAt"`
	UpdatedAt  time.Time `json:"updatedAt"`
}

type Answer struct {
	ID        string    `json:"id"`
	PostID    string    `json:"postId"`
	AuthorID  string    `json:"authorId"`
	Author    *User     `json:"author,omitempty"`
	Content   string    `json:"content"`
	Votes     int       `json:"votes"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type CreatePostRequest struct {
	RoomID  string   `json:"roomId" binding:"required"`
	Title   string   `json:"title" binding:"required,min=5,max=200"`
	Content string   `json:"content" binding:"required,min=10"`
	Images  []string `json:"images"`
}

type CreateAnswerRequest struct {
	Content string `json:"content" binding:"required,min=10"`
}

type VoteRequest struct {
	Type string `json:"type" binding:"required,oneof=up down"`
}
