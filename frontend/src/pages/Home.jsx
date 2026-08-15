import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-900 text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full flex flex-col items-center text-center">
        <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 mb-6 drop-shadow-sm">
          Brinexa E-Learning
        </h1>
        <p className="text-xl md:text-2xl text-slate-300 max-w-3xl text-center mb-10 leading-relaxed">
          An AI-powered platform for students, instructors, and administrators. 
          Enhance your learning with intelligent quizzes, PDF study tools, and personalized doubt clearing.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            to="/courses"
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl font-semibold text-lg transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] transform hover:-translate-y-1"
          >
            Explore Courses
          </Link>
          <Link 
            to="/pdf-study"
            className="px-8 py-4 bg-slate-800/80 hover:bg-slate-700 backdrop-blur-sm border border-slate-700/50 rounded-xl font-semibold text-lg transition-all hover:border-slate-500"
          >
            Try PDF Study
          </Link>
        </div>
      </div>
      
      {/* Decorative background elements */}
      <div className="fixed top-20 left-10 w-72 h-72 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="fixed bottom-20 right-10 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>
    </div>
  );
}
