require('dotenv').config();
const { pool } = require('./index');

async function migrateTables() {
  console.log('Migrating database schema tables to Neon PostgreSQL...');

  const createTablesSql = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role VARCHAR(50) DEFAULT 'student',
      avatar TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS courses (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      thumbnail_url TEXT,
      instructor_name VARCHAR(255) DEFAULT 'Sarah Jenkins',
      category VARCHAR(100),
      difficulty VARCHAR(50),
      rating TEXT DEFAULT '4.8',
      reviews INTEGER DEFAULT 120,
      duration VARCHAR(50) DEFAULT '10h 30m',
      is_published BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id SERIAL PRIMARY KEY,
      course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      duration VARCHAR(50),
      video_url TEXT,
      youtube_id VARCHAR(100),
      order_index INTEGER DEFAULT 1,
      summary TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
      progress INTEGER DEFAULT 0,
      completed_lessons JSONB DEFAULT '[]'::jsonb,
      enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pdf_documents (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(255) NOT NULL,
      pages_count INTEGER DEFAULT 1,
      pages_data JSONB NOT NULL,
      uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pdf_highlights (
      id SERIAL PRIMARY KEY,
      document_id INTEGER REFERENCES pdf_documents(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      page_number INTEGER NOT NULL,
      text TEXT NOT NULL,
      note TEXT,
      pinned BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pdf_bookmarks (
      id SERIAL PRIMARY KEY,
      document_id INTEGER REFERENCES pdf_documents(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      page_number INTEGER NOT NULL,
      label VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      topic VARCHAR(255) NOT NULL,
      difficulty VARCHAR(50) DEFAULT 'intermediate',
      questions JSONB NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      quiz_id INTEGER REFERENCES quizzes(id) ON DELETE SET NULL,
      topic VARCHAR(255),
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      percentage INTEGER NOT NULL,
      wrong_answers JSONB DEFAULT '[]'::jsonb,
      remediation_videos JSONB DEFAULT '{}'::jsonb,
      completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS doubt_sessions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      topic VARCHAR(255),
      messages JSONB NOT NULL,
      context TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS analytics_data (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      study_hours TEXT DEFAULT '42.5',
      pages_covered INTEGER DEFAULT 340,
      quizzes_taken INTEGER DEFAULT 14,
      avg_score INTEGER DEFAULT 86,
      weak_topics JSONB DEFAULT '["useEffect Cleanup", "Stale Closures in React", "Async Error Boundaries"]'::jsonb,
      activity_history JSONB DEFAULT '[]'::jsonb,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS study_groups (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      topic VARCHAR(255),
      members JSONB DEFAULT '[]'::jsonb,
      messages JSONB DEFAULT '[]'::jsonb,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS activity_events (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      event_type VARCHAR(50) NOT NULL,
      duration_minutes INTEGER DEFAULT 0,
      metadata JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(50) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      read BOOLEAN DEFAULT FALSE,
      action_url VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notification_settings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      daily_reminder_enabled BOOLEAN DEFAULT TRUE,
      daily_reminder_time TIME DEFAULT '09:00',
      streak_alerts_enabled BOOLEAN DEFAULT TRUE,
      achievement_alerts_enabled BOOLEAN DEFAULT TRUE,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    const client = await pool.connect();
    await client.query(createTablesSql);
    client.release();
    console.log('✅ Neon DB tables initialized successfully!');
  } catch (error) {
    console.error('❌ Table migration error:', error.message);
  }
}

migrateTables();
