-- Add discussions table
CREATE TABLE IF NOT EXISTS discussions (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL,
    author_id TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    votes INTEGER DEFAULT 0,
    reply_count INTEGER DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE INDEX idx_discussions_room_id ON discussions(room_id);
CREATE INDEX idx_discussions_author_id ON discussions(author_id);
CREATE INDEX idx_discussions_created_at ON discussions(created_at DESC);

-- Add discussion replies table
CREATE TABLE IF NOT EXISTS discussion_replies (
    id TEXT PRIMARY KEY,
    discussion_id TEXT NOT NULL,
    author_id TEXT NOT NULL,
    content TEXT NOT NULL,
    votes INTEGER DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    FOREIGN KEY (discussion_id) REFERENCES discussions(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE INDEX idx_discussion_replies_discussion_id ON discussion_replies(discussion_id);
CREATE INDEX idx_discussion_replies_author_id ON discussion_replies(author_id);
CREATE INDEX idx_discussion_replies_created_at ON discussion_replies(created_at ASC);

-- Add discussion votes table
CREATE TABLE IF NOT EXISTS discussion_votes (
    discussion_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    vote_type TEXT NOT NULL CHECK(vote_type IN ('up', 'down')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (discussion_id, user_id),
    FOREIGN KEY (discussion_id) REFERENCES discussions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Add global chat rooms table
CREATE TABLE IF NOT EXISTS global_chat_rooms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    icon TEXT,
    member_count INTEGER DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE INDEX idx_global_chat_rooms_member_count ON global_chat_rooms(member_count DESC);

-- Insert default global chat rooms
INSERT OR IGNORE INTO global_chat_rooms (id, name, description, icon, member_count, created_at, updated_at)
VALUES 
    ('general', 'General', 'General discussion for all topics', '💬', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('study-help', 'Study Help', 'Get help with your studies', '📚', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('project-showcase', 'Project Showcase', 'Show off your projects', '🚀', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('career-advice', 'Career Advice', 'Discuss career paths and advice', '💼', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('random', 'Random', 'Off-topic and casual chat', '🎲', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
