package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
	log "github.com/sirupsen/logrus"
)

// GetRooms returns all rooms
func GetRooms(c *gin.Context) {
	rooms, err := DB.GetAllRooms()
	if err != nil {
		log.WithError(err).Error("Failed to get rooms")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get rooms"})
		return
	}

	c.JSON(http.StatusOK, rooms)
}

// GetRoom returns a specific room
func GetRoom(c *gin.Context) {
	roomID := c.Param("roomId")

	room, err := DB.GetRoomByID(roomID)
	if err != nil {
		log.WithError(err).Error("Failed to get room")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get room"})
		return
	}
	if room == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Room not found"})
		return
	}

	c.JSON(http.StatusOK, room)
}

// GetRoomPosts returns all posts in a room
func GetRoomPosts(c *gin.Context) {
	roomID := c.Param("roomId")

	posts, err := DB.GetPostsByRoomID(roomID)
	if err != nil {
		log.WithError(err).Error("Failed to get room posts")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get posts"})
		return
	}

	c.JSON(http.StatusOK, posts)
}
