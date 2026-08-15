const { pgTable, serial, text, varchar, timestamp, boolean, integer, jsonb, time } = require('drizzle-orm/pg-core');

const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 50 }).default('student'),
  avatar: text('avatar'),
  createdAt: timestamp('created_at').defaultNow(),
});

const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  thumbnailUrl: text('thumbnail_url'),
  instructorName: varchar('instructor_name', { length: 255 }).default('Sarah Jenkins'),
  category: varchar('category', { length: 100 }),
  difficulty: varchar('difficulty', { length: 50 }),
  rating: text('rating').default('4.8'),
  reviews: integer('reviews').default(120),
  duration: varchar('duration', { length: 50 }).default('10h 30m'),
  isPublished: boolean('is_published').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

const lessons = pgTable('lessons', {
  id: serial('id').primaryKey(),
  courseId: integer('course_id').references(() => courses.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  duration: varchar('duration', { length: 50 }),
  videoUrl: text('video_url'),
  youtubeId: varchar('youtube_id', { length: 100 }),
  orderIndex: integer('order_index').default(1),
  summary: text('summary'),
  createdAt: timestamp('created_at').defaultNow(),
});

const enrollments = pgTable('enrollments', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  courseId: integer('course_id').references(() => courses.id).notNull(),
  progress: integer('progress').default(0),
  completedLessons: jsonb('completed_lessons').default([]),
  enrolledAt: timestamp('enrolled_at').defaultNow(),
});

const pdfDocuments = pgTable('pdf_documents', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  title: varchar('title', { length: 255 }).notNull(),
  pagesCount: integer('pages_count').default(1),
  pagesData: jsonb('pages_data').notNull(), // Array of { pageNumber, title, content }
  uploadedAt: timestamp('uploaded_at').defaultNow(),
});

const pdfHighlights = pgTable('pdf_highlights', {
  id: serial('id').primaryKey(),
  documentId: integer('document_id').references(() => pdfDocuments.id).notNull(),
  userId: integer('user_id').references(() => users.id),
  pageNumber: integer('page_number').notNull(),
  text: text('text').notNull(),
  note: text('note'),
  pinned: boolean('pinned').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

const pdfBookmarks = pgTable('pdf_bookmarks', {
  id: serial('id').primaryKey(),
  documentId: integer('document_id').references(() => pdfDocuments.id).notNull(),
  userId: integer('user_id').references(() => users.id),
  pageNumber: integer('page_number').notNull(),
  label: varchar('label', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
});

const quizzes = pgTable('quizzes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  topic: varchar('topic', { length: 255 }).notNull(),
  difficulty: varchar('difficulty', { length: 50 }).default('intermediate'),
  questions: jsonb('questions').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  quizId: integer('quiz_id').references(() => quizzes.id),
  topic: varchar('topic', { length: 255 }),
  score: integer('score').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  percentage: integer('percentage').notNull(),
  wrongAnswers: jsonb('wrong_answers').default([]),
  remediationVideos: jsonb('remediation_videos').default({}),
  completedAt: timestamp('completed_at').defaultNow(),
});

const doubtSessions = pgTable('doubt_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  topic: varchar('topic', { length: 255 }),
  messages: jsonb('messages').notNull(),
  context: text('context'),
  createdAt: timestamp('created_at').defaultNow(),
});

const analyticsData = pgTable('analytics_data', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull().unique(),
  studyHours: text('study_hours').default('42.5'),
  pagesCovered: integer('pages_covered').default(340),
  quizzesTaken: integer('quizzes_taken').default(14),
  avgScore: integer('avg_score').default(86),
  weakTopics: jsonb('weak_topics').default(['useEffect Cleanup', 'Stale Closures in React', 'Async Error Boundaries']),
  activityHistory: jsonb('activity_history').default([]),
  updatedAt: timestamp('updated_at').defaultNow(),
});

const studyGroups = pgTable('study_groups', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  topic: varchar('topic', { length: 255 }),
  members: jsonb('members').default([]),
  messages: jsonb('messages').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

const activityEvents = pgTable('activity_events', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  eventType: varchar('event_type', { length: 50 }).notNull(), // 'lesson_watch', 'pdf_read', 'quiz_complete'
  durationMinutes: integer('duration_minutes').default(0),
  metadata: jsonb('metadata').default({}), // { courseId, lessonId, documentId, topic, score, etc. }
  createdAt: timestamp('created_at').defaultNow(),
});

const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'daily_reminder', 'streak_warning', 'streak_broken', 'achievement', 'quiz_available'
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  read: boolean('read').default(false),
  actionUrl: varchar('action_url', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
});

const notificationSettings = pgTable('notification_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull().unique(),
  dailyReminderEnabled: boolean('daily_reminder_enabled').default(true),
  dailyReminderTime: time('daily_reminder_time').default('09:00'),
  streakAlertsEnabled: boolean('streak_alerts_enabled').default(true),
  achievementAlertsEnabled: boolean('achievement_alerts_enabled').default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

module.exports = {
  users,
  courses,
  lessons,
  enrollments,
  pdfDocuments,
  pdfHighlights,
  pdfBookmarks,
  quizzes,
  quizAttempts,
  doubtSessions,
  analyticsData,
  studyGroups,
  activityEvents,
  notifications,
  notificationSettings,
};
