package api

import (
	"net/http"
	"upstream-backend/internal/models"

	"github.com/gin-gonic/gin"
	log "github.com/sirupsen/logrus"
)

// GetDiscussions retrieves all discussions for a room
func GetDiscussions(c *gin.Context) {
	roomID := c.Param("roomId")
	if roomID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Room ID is required"})
		return
	}

	discussions, err := db.GetDiscussionsByRoom(roomID)
	if err != nil {
		log.WithError(err).Error("Failed to get discussions")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch discussions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"discussions": discussions,
	})
}

// GetDiscussion retrieves a single discussion by ID
func GetDiscussion(c *gin.Context) {
	discussionID := c.Param("discussionId")
	if discussionID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Discussion ID is required"})
		return
	}

	discussion, err := db.GetDiscussionByID(discussionID)
	if err != nil {
		log.WithError(err).Error("Failed to get discussion")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch discussion"})
		return
	}

	if discussion == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Discussion not found"})
		return
	}

	c.JSON(http.StatusOK, discussion)
}

// CreateDiscussion creates a new discussion
func CreateDiscussion(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var req models.CreateDiscussionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	discussion := &models.Discussion{
		RoomID:     req.RoomID,
		AuthorID:   userID.(string),
		Title:      req.Title,
		Content:    req.Content,
		Votes:      0,
		ReplyCount: 0,
	}

	if err := db.CreateDiscussion(discussion); err != nil {
		log.WithError(err).Error("Failed to create discussion")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create discussion"})
		return
	}

	// Fetch the created discussion with author info
	created, err := db.GetDiscussionByID(discussion.ID)
	if err != nil {
		log.WithError(err).Error("Failed to fetch created discussion")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Discussion created but failed to fetch"})
		return
	}

	log.WithFields(log.Fields{
		"discussion_id": discussion.ID,
		"author_id":     userID,
		"room_id":       req.RoomID,
	}).Info("Discussion created")

	c.JSON(http.StatusCreated, created)
}

// CreateDiscussionReply creates a reply to a discussion
func CreateDiscussionReply(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	discussionID := c.Param("discussionId")
	if discussionID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Discussion ID is required"})
		return
	}

	var req models.CreateDiscussionReplyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	reply := &models.DiscussionReply{
		DiscussionID: discussionID,
		AuthorID:     userID.(string),
		Content:      req.Content,
		Votes:        0,
	}

	if err := db.CreateDiscussionReply(reply); err != nil {
		log.WithError(err).Error("Failed to create discussion reply")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create reply"})
		return
	}

	// Fetch the user info
	user, err := db.GetUserByID(userID.(string))
	if err != nil {
		log.WithError(err).Warn("Failed to fetch user for reply")
	} else {
		reply.Author = user
	}

	log.WithFields(log.Fields{
		"reply_id":      reply.ID,
		"discussion_id": discussionID,
		"author_id":     userID,
	}).Info("Discussion reply created")

	c.JSON(http.StatusCreated, reply)
}

// VoteDiscussion handles voting on a discussion
func VoteDiscussion(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	discussionID := c.Param("discussionId")
	if discussionID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Discussion ID is required"})
		return
	}

	var req struct {
		VoteType string `json:"voteType" binding:"required,oneof=up down"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := db.VoteDiscussion(discussionID, userID.(string), req.VoteType); err != nil {
		log.WithError(err).Error("Failed to vote on discussion")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to vote"})
		return
	}

	log.WithFields(log.Fields{
		"discussion_id": discussionID,
		"user_id":       userID,
		"vote_type":     req.VoteType,
	}).Info("Discussion voted")

	c.JSON(http.StatusOK, gin.H{"message": "Vote recorded"})
}

// GetGlobalChatRooms retrieves all global chat rooms
func GetGlobalChatRooms(c *gin.Context) {
	rooms, err := db.GetGlobalChatRooms()
	if err != nil {
		log.WithError(err).Error("Failed to get global chat rooms")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch rooms"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"rooms": rooms,
	})
}
