require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const { router: authRoutes, authenticateToken } = require('./routes/auth');
const pdfRoutes = require('./routes/pdf');
const aiRoutes = require('./routes/ai');
const activityRoutes = require('./routes/activity');
const analyticsRoutes = require('./routes/analytics');
const dashboardRoutes = require('./routes/dashboard');
const coursesRoutes = require('./routes/courses');
const notificationsRoutes = require('./routes/notifications');

app.use('/api/auth', authRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/activity', authenticateToken, activityRoutes);
app.use('/api/analytics', authenticateToken, analyticsRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/notifications', authenticateToken, notificationsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Brinexa E-learning API is running' });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
