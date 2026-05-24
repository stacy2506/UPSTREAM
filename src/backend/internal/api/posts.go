package api

import (
	"net/http"
	"time"
	"upstream-backend/internal/models"

	"github.com/google/uuid"
	"github.com/gin-gonic/gin"
	log "github.com/sirupsen/logrus"
)

// CreatePost creates a new post
func CreatePost(c *gin.Context) {
	userID, _ := c.Get("userID")

	var req models.CreatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify room exists
	room, err := DB.GetRoomByID(req.RoomID)
	if err != nil || room == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid room ID"})
		return
	}

	// Create post
	post := &models.Post{
		ID:        uuid.New().String(),
		RoomID:    req.RoomID,
		AuthorID:  userID.(string),
		Title:     req.Title,
		Content:   req.Content,
		Images:    req.Images,
		Votes:     0,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	if err := DB.CreatePost(post); err != nil {
		log.WithError(err).Error("Failed to create post")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create post"})
		return
	}

	// Get full post with author
	fullPost, err := DB.GetPostByID(post.ID)
	if err != nil {
		log.WithError(err).Error("Failed to get created post")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create post"})
		return
	}

	log.WithField("post_id", post.ID).Info("Post created successfully")

	c.JSON(http.StatusCreated, fullPost)
}

// GetPost returns a specific post with answers
func GetPost(c *gin.Context) {
	postID := c.Param("postId")

	post, err := DB.GetPostByID(postID)
	if err != nil {
		log.WithError(err).Error("Failed to get post")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get post"})
		return
	}
	if post == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	c.JSON(http.StatusOK, post)
}

// CreateAnswer creates an answer to a post
func CreateAnswer(c *gin.Context) {
	userID, _ := c.Get("userID")
	postID := c.Param("postId")

	var req models.CreateAnswerRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify post exists
	post, err := DB.GetPostByID(postID)
	if err != nil || post == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	// Create answer
	answer := &models.Answer{
		ID:        uuid.New().String(),
		PostID:    postID,
		AuthorID:  userID.(string),
		Content:   req.Content,
		Votes:     0,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	if err := DB.CreateAnswer(answer); err != nil {
		log.WithError(err).Error("Failed to create answer")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create answer"})
		return
	}

	// Get answer with author
	answer.Author, _ = DB.GetUserByID(answer.AuthorID)

	log.WithFields(log.Fields{
		"answer_id": answer.ID,
		"post_id":   postID,
	}).Info("Answer created successfully")

	c.JSON(http.StatusCreated, answer)
}

// VotePost votes on a post
func VotePost(c *gin.Context) {
	userID, _ := c.Get("userID")
	postID := c.Param("postId")

	var req models.VoteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify post exists
	post, err := DB.GetPostByID(postID)
	if err != nil || post == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	// Get current user vote
	currentVote, err := DB.GetUserVote(userID.(string), postID, "post")
	if err != nil {
		log.WithError(err).Error("Failed to get user vote")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process vote"})
		return
	}

	// If same vote, remove it; otherwise update it
	if currentVote == req.Type {
		if err := DB.DeleteVote(userID.(string), postID, "post"); err != nil {
			log.WithError(err).Error("Failed to delete vote")
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process vote"})
			return
		}
	} else {
		if err := DB.CreateOrUpdateVote(userID.(string), postID, "post", req.Type); err != nil {
			log.WithError(err).Error("Failed to update vote")
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process vote"})
			return
		}
	}

	// Get updated vote count
	voteCount, err := DB.GetVoteCount(postID, "post")
	if err != nil {
		log.WithError(err).Error("Failed to get vote count")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process vote"})
		return
	}

	// Update post votes
	if err := DB.UpdatePostVotes(postID, voteCount); err != nil {
		log.WithError(err).Error("Failed to update post votes")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process vote"})
		return
	}

	post.Votes = voteCount

	c.JSON(http.StatusOK, post)
}
