package ws

import (
	"encoding/json"
	"time"
	"upstream-backend/internal/models"

	"github.com/google/uuid"
	"github.com/gorilla/websocket"
	log "github.com/sirupsen/logrus"
)

const (
	// Time allowed to write a message to the peer
	writeWait = 10 * time.Second

	// Time allowed to read the next pong message from the peer
	pongWait = 60 * time.Second

	// Send pings to peer with this period (must be less than pongWait)
	pingPeriod = (pongWait * 9) / 10

	// Maximum message size allowed from peer
	maxMessageSize = 8192 // 8KB
)

// Client represents a WebSocket connection
type Client struct {
	Hub    *Hub
	Conn   *websocket.Conn
	Send   chan []byte
	UserID string
	RoomID string
}

// ReadPump pumps messages from the WebSocket connection to the hub
func (c *Client) ReadPump() {
	defer func() {
		c.Hub.unregister <- c
		c.Conn.Close()
	}()

	c.Conn.SetReadLimit(maxMessageSize)
	c.Conn.SetReadDeadline(time.Now().Add(pongWait))
	c.Conn.SetPongHandler(func(string) error {
		c.Conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})

	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.WithError(err).Error("WebSocket error")
			}
			break
		}

		// Parse incoming message
		var wsMsg models.WSMessage
		if err := json.Unmarshal(message, &wsMsg); err != nil {
			log.WithError(err).Warn("Failed to parse WebSocket message")
			continue
		}

		// Handle different message types
		c.handleMessage(&wsMsg)
	}
}

// WritePump pumps messages from the hub to the WebSocket connection
func (c *Client) WritePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		c.Conn.Close()
	}()

	for {
		select {
		case message, ok := <-c.Send:
			c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				// Hub closed the channel
				c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			w, err := c.Conn.NextWriter(websocket.TextMessage)
			if err != nil {
				return
			}
			w.Write(message)

			// Add queued messages to the current WebSocket message
			n := len(c.Send)
			for i := 0; i < n; i++ {
				w.Write([]byte{'\n'})
				w.Write(<-c.Send)
			}

			if err := w.Close(); err != nil {
				return
			}

		case <-ticker.C:
			c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.Conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

// handleMessage processes incoming WebSocket messages
func (c *Client) handleMessage(wsMsg *models.WSMessage) {
	switch wsMsg.Type {
	case "chat":
		c.handleChatMessage(wsMsg)
	case "typing":
		c.handleTypingIndicator(wsMsg)
	case "join":
		c.handleJoin(wsMsg)
	default:
		log.WithField("type", wsMsg.Type).Warn("Unknown message type")
	}
}

// handleChatMessage handles chat messages
func (c *Client) handleChatMessage(wsMsg *models.WSMessage) {
	log.WithFields(log.Fields{
		"user_id": c.UserID,
		"room_id": c.RoomID,
		"payload": wsMsg.Payload,
	}).Info("Processing chat message")

	// Parse chat message from payload
	payloadBytes, err := json.Marshal(wsMsg.Payload)
	if err != nil {
		log.WithError(err).Error("Failed to marshal payload")
		return
	}

	var payload struct {
		Message struct {
			Content string `json:"content"`
			ReplyTo string `json:"replyTo"`
			GifURL  string `json:"gifUrl"`
		} `json:"message"`
	}

	if err := json.Unmarshal(payloadBytes, &payload); err != nil {
		log.WithError(err).WithField("payload", string(payloadBytes)).Error("Failed to parse chat message")
		return
	}

	log.WithFields(log.Fields{
		"content":  payload.Message.Content,
		"reply_to": payload.Message.ReplyTo,
		"gif_url":  payload.Message.GifURL,
	}).Info("Parsed message content")

	// Get user info
	user, err := c.Hub.db.GetUserByID(c.UserID)
	if err != nil {
		log.WithError(err).Error("Failed to get user")
		return
	}

	// Create chat message
	chatMsg := &models.ChatMessage{
		ID:        uuid.New().String(),
		RoomID:    c.RoomID,
		AuthorID:  c.UserID,
		Author:    user,
		Content:   payload.Message.Content,
		ReplyTo:   payload.Message.ReplyTo,
		GifURL:    payload.Message.GifURL,
		Type:      "text",
		CreatedAt: time.Now(),
	}

	log.WithFields(log.Fields{
		"message_id": chatMsg.ID,
		"author":     user.Username,
		"content":    chatMsg.Content,
	}).Info("Created chat message object")

	// Save to database
	if err := c.Hub.db.CreateChatMessage(chatMsg); err != nil {
		log.WithError(err).Error("Failed to save chat message")
		return
	}

	log.WithField("message_id", chatMsg.ID).Info("Saved chat message to database")

	// Broadcast to room
	response := models.WSMessage{
		Type: "chat",
		Payload: map[string]interface{}{
			"message": chatMsg,
		},
	}

	responseBytes, _ := json.Marshal(response)
	
	log.WithFields(log.Fields{
		"message_id":   chatMsg.ID,
		"room_id":      c.RoomID,
		"clients_count": c.Hub.GetRoomClients(c.RoomID),
	}).Info("Broadcasting message to room")
	
	c.Hub.BroadcastToRoom(c.RoomID, responseBytes, nil)

	log.WithFields(log.Fields{
		"message_id": chatMsg.ID,
		"room_id":    c.RoomID,
		"user_id":    c.UserID,
	}).Info("Chat message sent successfully")
}

// handleTypingIndicator handles typing indicators
func (c *Client) handleTypingIndicator(wsMsg *models.WSMessage) {
	// Broadcast typing indicator to other clients (exclude sender)
	responseBytes, _ := json.Marshal(wsMsg)
	c.Hub.BroadcastToRoom(c.RoomID, responseBytes, c)
}

// handleJoin handles join room requests
func (c *Client) handleJoin(wsMsg *models.WSMessage) {
	// Get recent messages for the room
	messages, err := c.Hub.db.GetChatMessages(c.RoomID, 50)
	if err != nil {
		log.WithError(err).Error("Failed to get chat messages")
		return
	}

	// Send message history to the client
	response := models.WSMessage{
		Type: "history",
		Payload: map[string]interface{}{
			"messages": messages,
		},
	}

	responseBytes, _ := json.Marshal(response)
	c.Send <- responseBytes

	// Notify room of new user
	user, _ := c.Hub.db.GetUserByID(c.UserID)
	joinNotification := models.WSMessage{
		Type: "user_joined",
		Payload: map[string]interface{}{
			"user": user,
		},
	}

	joinBytes, _ := json.Marshal(joinNotification)
	c.Hub.BroadcastToRoom(c.RoomID, joinBytes, c)
}