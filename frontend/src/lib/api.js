const API_URL = '/api';

async function request(path, options = {}) {
  const url = `${API_URL}${path}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('brinexa_token') : null;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  };

  const res = await fetch(url, config);

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Health
  health: () => request('/health'),

  // Dashboard
  getDashboard: () => request('/dashboard'),

  // Courses
  getCourses: () => request('/courses'),
  getCourse: (id) => request(`/courses/${id}`),
  enrollCourse: (courseId) => request(`/courses/${courseId}/enroll`, { method: 'POST' }),

  // PDF
  getPdfs: () => request('/pdf'),
  getPdfById: (id) => request(`/pdf/${id}`),
  uploadPdf: (payload) =>
    payload instanceof FormData
      ? fetch(`${API_URL}/pdf/upload`, { method: 'POST', body: payload }).then((r) => r.json())
      : request('/pdf/upload', { method: 'POST', body: JSON.stringify(payload) }),
  deletePdf: (id) => request(`/pdf/${id}`, { method: 'DELETE' }),
  searchPdf: (id, query) => request(`/pdf/${id}/search?q=${encodeURIComponent(query)}`),

  // AI Quiz
  generateQuiz: (payload, difficulty) => {
    if (payload instanceof FormData) {
      const token = typeof window !== 'undefined' ? localStorage.getItem('brinexa_token') : null;
      return fetch(`${API_URL}/ai/quiz`, {
        method: 'POST',
        body: payload,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      }).then(r => r.json());
    }
    const body = typeof payload === 'string' ? { topic: payload, difficulty } : payload;
    return request('/ai/quiz', { method: 'POST', body: JSON.stringify(body) });
  },
  submitQuiz: (quizId, answers, questions) =>
    request('/ai/quiz/submit', { method: 'POST', body: JSON.stringify({ quizId, answers, questions }) }),

  // AI Tutor / Doubt Clear
  askTutor: (message, context, history) =>
    request('/ai/tutor', {
      method: 'POST',
      body: JSON.stringify({ message, context, history }),
    }),
  getTutorHistory: () => request('/ai/tutor/history'),

  // AI Explain
  explainAnswer: (question, userAnswer, correctAnswer) =>
    request('/ai/explain', {
      method: 'POST',
      body: JSON.stringify({ question, userAnswer, correctAnswer }),
    }),

  // Remediation Videos
  getRemediationVideos: (topics) =>
    request('/ai/remediation-videos', {
      method: 'POST',
      body: JSON.stringify({ topics }),
    }),

  // AI PDF Chat
  chatWithPdf: (documentTitle, pageContent, question) =>
    request('/ai/pdf-chat', {
      method: 'POST',
      body: JSON.stringify({ documentTitle, pageContent, question }),
    }),
  summarize: (title, content) =>
    request('/ai/summarize', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    }),

  // Analytics
  getAnalyticsOverview: () => request('/analytics/overview'),
  getQuizHistory: () => request('/analytics/quiz-history'),
  getWeakTopics: () => request('/analytics/weak-topics'),
  getActivityData: () => request('/analytics/activity'),
  getAnalyticsCalendar: () => request('/analytics/calendar'),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationsRead: (ids = 'all') =>
    request('/notifications/mark-read', { method: 'POST', body: JSON.stringify({ ids }) }),
  getNotificationSettings: () => request('/notifications/settings'),
  updateNotificationSettings: (settings) =>
    request('/notifications/settings', { method: 'POST', body: JSON.stringify(settings) }),

  // Activity Tracking
  trackActivity: (eventType, durationMinutes = 0, metadata = {}) =>
    request('/activity/track', {
      method: 'POST',
      body: JSON.stringify({ eventType, durationMinutes, metadata }),
    }),

  // Auth
  // Auth & 6-Digit OTP System
  sendOtp: (email, purpose = 'signup') =>
    request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose }),
    }),
  verifySignupOtp: (name, email, password, otp) =>
    request('/auth/verify-signup-otp', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, otp }),
    }),
  verifyLoginOtp: (email, otp, provider = 'gmail') =>
    request('/auth/verify-login-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp, provider }),
    }),
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name, email, password) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  loginWithGoogle: (payload) =>
    request('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
};
