package ws

import (
	"upstream-backend/internal/database"

	log "github.com/sirupsen/logrus"
)

// Hub manages all WebSocket connections and message broadcasting
type Hub struct {
	// Database
	db *database.Database

	// Registered clients per room
	rooms map[string]map[*Client]bool

	// Register requests from clients
	register chan *Client

	// Unregister requests from clients
	unregister chan *Client

	// Broadcast messages to all clients in a room
	broadcast chan *BroadcastMessage
}

type BroadcastMessage struct {
	RoomID  string
	Message []byte
	Exclude *Client // Optional: exclude this client from receiving the message
}

func NewHub(db *database.Database) *Hub {
	return &Hub{
		db:         db,
		rooms:      make(map[string]map[*Client]bool),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		broadcast:  make(chan *BroadcastMessage),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			// Create room if it doesn't exist
			if _, exists := h.rooms[client.RoomID]; !exists {
				h.rooms[client.RoomID] = make(map[*Client]bool)
			}
			h.rooms[client.RoomID][client] = true
			
			log.WithFields(log.Fields{
				"user_id": client.UserID,
				"room_id": client.RoomID,
				"clients": len(h.rooms[client.RoomID]),
			}).Info("Client registered")

		case client := <-h.unregister:
			if clients, exists := h.rooms[client.RoomID]; exists {
				if _, ok := clients[client]; ok {
					delete(clients, client)
					close(client.Send)
					
					// Remove room if empty
					if len(clients) == 0 {
						delete(h.rooms, client.RoomID)
					}
					
					log.WithFields(log.Fields{
						"user_id": client.UserID,
						"room_id": client.RoomID,
					}).Info("Client unregistered")
				}
			}

		case message := <-h.broadcast:
			if clients, exists := h.rooms[message.RoomID]; exists {
				for client := range clients {
					// Skip excluded client (e.g., sender)
					if message.Exclude != nil && client == message.Exclude {
						continue
					}
					
					select {
					case client.Send <- message.Message:
					default:
						// Client's send channel is full, disconnect
						close(client.Send)
						delete(clients, client)
						log.WithField("user_id", client.UserID).Warn("Client send buffer full, disconnecting")
					}
				}
			}
		}
	}
}

// BroadcastToRoom sends a message to all clients in a specific room
func (h *Hub) BroadcastToRoom(roomID string, message []byte, exclude *Client) {
	h.broadcast <- &BroadcastMessage{
		RoomID:  roomID,
		Message: message,
		Exclude: exclude,
	}
}

// GetRoomClients returns the number of clients in a room
func (h *Hub) GetRoomClients(roomID string) int {
	if clients, exists := h.rooms[roomID]; exists {
		return len(clients)
	}
	return 0
}