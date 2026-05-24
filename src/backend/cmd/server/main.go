package main

import (
	"context"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
	"upstream-backend/internal/api"
	"upstream-backend/internal/config"
	"upstream-backend/internal/database"
	"upstream-backend/internal/middleware"
	"upstream-backend/internal/ws"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	log "github.com/sirupsen/logrus"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Setup logger
	setupLogger(cfg)

	log.Info("Starting UPSTREAM backend server...")

	// Initialize database
	db, err := database.New(cfg.DatabasePath)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.Close()

	// Set Gin mode
	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Initialize WebSocket hub with database
	hub := ws.NewHub(db)
	go hub.Run()

	// Setup router with database
	router := setupRouter(cfg, hub, db)

	// Create HTTP server
	srv := &http.Server{
		Addr:           ":" + cfg.Port,
		Handler:        router,
		ReadTimeout:    15 * time.Second,
		WriteTimeout:   15 * time.Second,
		IdleTimeout:    60 * time.Second,
		MaxHeaderBytes: 1 << 20, // 1 MB
	}

	// Start server in a goroutine
	go func() {
		log.Infof("Server listening on port %s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Info("Shutting down server...")

	// Graceful shutdown with 5 second timeout
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	log.Info("Server exited successfully")
}

func setupRouter(cfg *config.Config, hub *ws.Hub, db *database.Database) *gin.Engine {
	router := gin.New()

	// Global middleware
	router.Use(gin.Recovery())
	router.Use(middleware.Logger())
	router.Use(middleware.ErrorHandler())

	// CORS configuration
	corsConfig := cors.Config{
		AllowOrigins:     cfg.AllowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization", "X-Request-ID"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}
	router.Use(cors.New(corsConfig))

	// Health check endpoint
	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "healthy",
			"time":   time.Now().Unix(),
		})
	})

	// API v1 routes
	v1 := router.Group("/api/v1")
	{
		// Set database for API handlers
		api.SetDatabase(db)

		// Authentication routes
		auth := v1.Group("/auth")
		{
			auth.POST("/signup", api.SignUp)
			auth.POST("/login", api.Login)
			auth.POST("/logout", middleware.Auth(), api.Logout)
			auth.GET("/me", middleware.Auth(), api.GetCurrentUser)
		}

		// Room routes
		rooms := v1.Group("/rooms")
		rooms.Use(middleware.Auth())
		{
			rooms.GET("", api.GetRooms)
			rooms.GET("/:roomId", api.GetRoom)
			rooms.GET("/:roomId/posts", api.GetRoomPosts)
		}

		// Post routes
		posts := v1.Group("/posts")
		posts.Use(middleware.Auth())
		{
			posts.POST("", middleware.RateLimit(5, time.Minute), api.CreatePost)
			posts.GET("/:postId", api.GetPost)
			posts.POST("/:postId/answers", middleware.RateLimit(10, time.Minute), api.CreateAnswer)
			posts.PUT("/:postId/vote", api.VotePost)
		}

		// Discussion routes
		discussions := v1.Group("/discussions")
		discussions.Use(middleware.Auth())
		{
			discussions.GET("/:roomId/list", api.GetDiscussions)
			discussions.GET("/:discussionId", api.GetDiscussion)
			discussions.POST("", middleware.RateLimit(5, time.Minute), api.CreateDiscussion)
			discussions.POST("/:discussionId/replies", middleware.RateLimit(10, time.Minute), api.CreateDiscussionReply)
			discussions.PUT("/:discussionId/vote", api.VoteDiscussion)
		}

		// Global chat rooms
		globalRooms := v1.Group("/global-rooms")
		globalRooms.Use(middleware.Auth())
		{
			globalRooms.GET("", api.GetGlobalChatRooms)
		}

		// Upload routes
		uploads := v1.Group("/uploads")
		uploads.Use(middleware.Auth())
		uploads.Use(middleware.RateLimit(10, time.Minute))
		{
			uploads.POST("/image", api.UploadImage)
		}

		// User routes
		users := v1.Group("/users")
		users.Use(middleware.Auth())
		{
			users.GET("/:userId", api.GetUser)
			users.PATCH("/profile", api.UpdateProfile)
		}
	}

	// WebSocket endpoint
	router.GET("/ws", func(c *gin.Context) {
		ws.ServeWS(hub, c)
	})

	// Serve static files for uploads
	router.Static("/uploads", cfg.UploadPath)

	return router
}

func setupLogger(cfg *config.Config) {
	// Set log format
	log.SetFormatter(&log.JSONFormatter{
		TimestampFormat: time.RFC3339,
	})

	// Set log output
	log.SetOutput(os.Stdout)

	// Set log level
	level, err := log.ParseLevel(cfg.LogLevel)
	if err != nil {
		level = log.InfoLevel
	}
	log.SetLevel(level)

	log.WithFields(log.Fields{
		"environment": cfg.Environment,
		"log_level":   level.String(),
	}).Info("Logger initialized")
}