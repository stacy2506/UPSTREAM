package ws

import (
	"net/http"
	"upstream-backend/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
	log "github.com/sirupsen/logrus"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		// In production, validate origin properly
		return true
	},
}

// ServeWS handles WebSocket requests from clients
func ServeWS(hub *Hub, c *gin.Context) {
	// Get token from query parameter
	token := c.Query("token")
	if token == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Token required"})
		return
	}

	// Validate token
	userID, err := services.ValidateJWT(token)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	// Get room ID from query parameter
	roomID := c.Query("room")
	if roomID == "" {
		roomID = "global" // Default to global chat
	}

	// Upgrade connection to WebSocket
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.WithError(err).Error("Failed to upgrade connection")
		return
	}

	// Create client
	client := &Client{
		Hub:    hub,
		Conn:   conn,
		Send:   make(chan []byte, 256),
		UserID: userID,
		RoomID: roomID,
	}

	// Register client
	client.Hub.register <- client

	// Start read and write pumps
	go client.WritePump()
	go client.ReadPump()

	log.WithFields(log.Fields{
		"user_id": userID,
		"room_id": roomID,
	}).Info("WebSocket connection established")
}
