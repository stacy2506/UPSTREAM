package models

import "time"

type Message struct {
	ID        string    `json:"id"`
	RoomID    string    `json:"roomId"`
	AuthorID  string    `json:"authorId"`
	Author    *User     `json:"author,omitempty"`
	Content   string    `json:"content"`
	ReplyTo   string    `json:"replyTo,omitempty"`
	GifURL    string    `json:"gifUrl,omitempty"`
	Type      string    `json:"type"` // text, gif, system
	CreatedAt time.Time `json:"createdAt"`
}

// WebSocket message types
type WSMessageType string

const (
	WSMessageTypeChat      WSMessageType = "chat"
	WSMessageTypeJoin      WSMessageType = "join"
	WSMessageTypeLeave     WSMessageType = "leave"
	WSMessageTypeTyping    WSMessageType = "typing"
	WSMessageTypeUserList  WSMessageType = "user_list"
	WSMessageTypeError     WSMessageType = "error"
)

type WSMessage struct {
	Type    WSMessageType `json:"type"`
	Payload interface{}   `json:"payload"`
}

type ChatPayload struct {
	Message *Message `json:"message"`
}

type TypingPayload struct {
	UserID   string `json:"userId"`
	Username string `json:"username"`
	RoomID   string `json:"roomId"`
	IsTyping bool   `json:"isTyping"`
}

type UserListPayload struct {
	RoomID string   `json:"roomId"`
	Users  []string `json:"users"`
}
