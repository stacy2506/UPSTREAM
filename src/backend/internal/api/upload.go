package api

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"upstream-backend/internal/config"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	log "github.com/sirupsen/logrus"
)

var uploadCfg *config.Config

func init() {
	uploadCfg = config.Load()
}

// UploadImage handles image file uploads
func UploadImage(c *gin.Context) {
	// Get file from request
	file, err := c.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file provided"})
		return
	}

	// Validate file size
	if file.Size > uploadCfg.MaxUploadSize {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": fmt.Sprintf("File too large. Max size: %d MB", uploadCfg.MaxUploadSize/(1024*1024)),
		})
		return
	}

	// Validate file type
	contentType := file.Header.Get("Content-Type")
	if !isValidImageType(contentType) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid file type. Only images allowed"})
		return
	}

	// Generate unique filename
	ext := filepath.Ext(file.Filename)
	filename := uuid.New().String() + ext

	// Create upload directory if it doesn't exist
	if err := os.MkdirAll(uploadCfg.UploadPath, 0755); err != nil {
		log.WithError(err).Error("Failed to create upload directory")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload file"})
		return
	}

	// Save file
	filepath := filepath.Join(uploadCfg.UploadPath, filename)
	if err := c.SaveUploadedFile(file, filepath); err != nil {
		log.WithError(err).Error("Failed to save file")
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload file"})
		return
	}

	// Generate file URL
	fileURL := fmt.Sprintf("/uploads/%s", filename)

	log.WithFields(log.Fields{
		"filename": filename,
		"size":     file.Size,
	}).Info("File uploaded successfully")

	c.JSON(http.StatusOK, gin.H{
		"url":      fileURL,
		"filename": filename,
		"size":     file.Size,
	})
}

func isValidImageType(contentType string) bool {
	validTypes := map[string]bool{
		"image/jpeg": true,
		"image/jpg":  true,
		"image/png":  true,
		"image/gif":  true,
		"image/webp": true,
	}
	return validTypes[contentType]
}
