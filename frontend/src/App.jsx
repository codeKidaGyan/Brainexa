import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CourseCatalog from './pages/CourseCatalog';
import CourseDetail from './pages/CourseDetail';
import LessonPlayer from './pages/LessonPlayer';
import PDFStudy from './pages/PDFStudy';
import AIQuiz from './pages/AIQuiz';
import DoubtClear from './pages/DoubtClear';
import Analytics from './pages/Analytics';
import GroupStudy from './pages/GroupStudy';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider } from './lib/auth';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/welcome" element={<Home />} />

          {/* Main App Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/courses" element={<CourseCatalog />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/learn/:id" element={<LessonPlayer />} />
            <Route path="/pdf-study" element={<PDFStudy />} />
            <Route path="/quizzes" element={<AIQuiz />} />
            <Route path="/doubts" element={<DoubtClear />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/group-study" element={<GroupStudy />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
