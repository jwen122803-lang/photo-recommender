-- 热点话题表
CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT NOT NULL,
    source TEXT NOT NULL,
    hot_score INTEGER DEFAULT 0,
    tags TEXT,
    fetched_at DATE NOT NULL,
    sample_url TEXT
);

-- 历史推荐记录
CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE NOT NULL,
    location TEXT NOT NULL,
    weather TEXT,
    main_topic TEXT,
    style TEXT,
    spot TEXT,
    page_path TEXT
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_topics_date ON topics(fetched_at);
CREATE INDEX IF NOT EXISTS idx_topics_tags ON topics(tags);
CREATE INDEX IF NOT EXISTS idx_recommendations_date ON recommendations(date);
