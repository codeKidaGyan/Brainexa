import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, BookOpen, BrainCircuit, ChevronRight, Sparkles, Target, BarChart3, Loader2 } from 'lucide-react';
import { StatCard, Card } from '../components/UI';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';

function CourseCard({ course }) {
  return (
    <Card hover className="overflow-hidden">
      <div className={`relative h-32 bg-gradient-to-br ${course.color} p-5`}>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <span className="relative text-4xl font-bold text-white/90">{course.icon}</span>
        <span className="absolute right-4 top-4 rounded-full bg-black/20 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
          {course.level}
        </span>
      </div>

      <div className="p-5">
        <p className="text-xs font-medium text-violet-300">{course.category}</p>
        <h3 className="heading mt-2 min-h-[3rem] text-base font-semibold text-white leading-6">{course.title}</h3>

        <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
          <span>{course.progress}% complete</span>
          <span>{course.lessons} lessons</span>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-700"
            style={{ width: `${course.progress}%` }}
          />
        </div>

        <NavLink
          to={`/courses/${course.id}`}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          Continue learning
          <ChevronRight size={15} />
        </NavLink>
      </div>
    </Card>
  );
}

function WeeklyFocus({ weeklyActivity, studyTime }) {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const maxVal = Math.max(...weeklyActivity, 1);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading text-lg font-bold text-white">Weekly Focus</h2>
          <p className="mt-1 text-xs text-slate-500">Your activity this week</p>
        </div>
        <BarChart3 size={19} className="text-violet-300" />
      </div>

      <div className="mt-8 flex h-36 items-end justify-between gap-2">
        {weeklyActivity.map((minutes, i) => {
          const height = maxVal > 0 ? (minutes / maxVal) * 100 : 0;
          return (
            <div key={`${days[i]}-${i}`} className="flex h-full flex-1 flex-col justify-end gap-2">
              <div
                className={[
                  'rounded-t-md transition-all duration-500',
                  minutes > 0 && i === weeklyActivity.indexOf(Math.max(...weeklyActivity))
                    ? 'bg-gradient-to-t from-violet-500 to-cyan-300'
                    : minutes > 0
                    ? 'bg-white/15'
                    : 'bg-white/5',
                ].join(' ')}
                style={{ height: `${Math.max(height, 2)}%` }}
                title={`${minutes} min`}
              />
              <span className="text-center text-[10px] text-slate-600">{days[i]}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5">
        <p className="text-xs text-slate-500">Total this week</p>
        <p className="heading mt-1 text-2xl font-bold text-white">{studyTime}</p>
      </div>
    </Card>
  );
}

function EmptyCoursesState() {
  return (
    <Card className="p-8 text-center">
      <BookOpen size={40} className="mx-auto text-slate-600 mb-3" />
      <h3 className="heading text-lg font-semibold text-white mb-2">No courses enrolled yet</h3>
      <p className="text-sm text-slate-500 mb-4">Start learning by enrolling in a course.</p>
      <NavLink
        to="/courses"
        className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
      >
        Browse courses
        <ChevronRight size={15} />
      </NavLink>
    </Card>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'Learner';

  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getDashboard();
        setDashData(data);
      } catch (err) {
        console.warn('Dashboard fetch error:', err);
        setDashData({
          stats: {
            studyTime: '0h 0m',
            studyTimeDelta: '0%',
            streak: 0,
            streakNote: 'Start today!',
            avgQuizScore: 0,
            avgQuizDelta: 'No quizzes yet',
            lessonsCompleted: 0,
            totalLessons: 0,
          },
          enrolledCourses: [],
          weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
          recentActivity: [],
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto text-violet-400 animate-spin" size={40} />
          <p className="text-white mt-4 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = dashData?.stats || {};
  const enrolledCourses = dashData?.enrolledCourses || [];
  const weeklyActivity = dashData?.weeklyActivity || [0, 0, 0, 0, 0, 0, 0];

  return (
    <main className="mx-auto max-w-7xl p-5 lg:p-8">
      {/* Header */}
      <div className="mb-9 flex flex-col justify-between gap-4 md:flex-row md:items-end animate-fade-in">
        <div>
          <p className="mb-2 text-sm text-violet-300">{today}</p>
          <h1 className="heading text-3xl font-bold tracking-tight text-white md:text-4xl">
            {getGreeting()}, {firstName} <span className="text-violet-400">✦</span>
          </h1>
          <p className="mt-2 text-slate-400">Small steps today create remarkable results tomorrow.</p>
        </div>

        <NavLink
          to="/doubts"
          className="flex w-fit items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 active:scale-[0.98]"
        >
          <Sparkles size={17} />
          Ask AI Tutor
        </NavLink>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <StatCard
          icon={Activity}
          label="Study time this week"
          value={stats.studyTime || '0h 0m'}
          meta={stats.studyTimeDelta || '0%'}
          tone="bg-cyan-400/15 text-cyan-300"
        />
        <StatCard
          icon={Target}
          label="Current streak"
          value={`${stats.streak || 0} days`}
          meta={stats.streakNote || 'Start today!'}
          tone="bg-amber-400/15 text-amber-300"
        />
        <StatCard
          icon={BrainCircuit}
          label="Average quiz score"
          value={`${stats.avgQuizScore || 0}%`}
          meta={stats.avgQuizDelta || 'No quizzes yet'}
          tone="bg-violet-400/15 text-violet-300"
        />
        <StatCard
          icon={BookOpen}
          label="Lessons completed"
          value={`${stats.lessonsCompleted || 0} / ${stats.totalLessons || 0}`}
          meta="This month"
          tone="bg-emerald-400/15 text-emerald-300"
        />
      </div>

      {/* Continue Learning + Weekly Focus */}
      <section className="mt-10 grid gap-6 xl:grid-cols-[1fr_350px] animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="heading text-xl font-bold text-white">Continue Learning</h2>
              <p className="mt-1 text-sm text-slate-500">Pick up where you left off.</p>
            </div>
            <NavLink className="text-sm text-violet-300 hover:text-violet-200 transition-colors" to="/courses">
              View all
            </NavLink>
          </div>
          {enrolledCourses.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {enrolledCourses.slice(0, 2).map((c) => (
                <CourseCard course={c} key={c.id} />
              ))}
            </div>
          ) : (
            <EmptyCoursesState />
          )}
        </div>
        <WeeklyFocus weeklyActivity={weeklyActivity} studyTime={stats.studyTime || '0h 0m'} />
      </section>

      {/* All Courses */}
      {enrolledCourses.length > 0 && (
        <section className="mt-10 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="heading text-xl font-bold text-white">Your Courses</h2>
              <p className="mt-1 text-sm text-slate-500">Keep building momentum.</p>
            </div>
            <NavLink className="text-sm text-violet-300 hover:text-violet-200 transition-colors" to="/courses">
              Browse courses
            </NavLink>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {enrolledCourses.map((c) => (
              <CourseCard course={c} key={c.id} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
