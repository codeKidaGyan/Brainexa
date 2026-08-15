import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Target, BrainCircuit, Clock, FileText, PieChart, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, StatCard } from '../components/UI';
import { api } from '../lib/api';

function ScoreTrendChart({ history }) {
  if (!history.length) {
    return (
      <Card className="p-6 flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <TrendingUp size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-sm text-slate-500">No quiz data yet</p>
          <p className="text-xs text-slate-600 mt-1">Take a quiz to see your score trend</p>
        </div>
      </Card>
    );
  }

  const maxScore = 100;
  const chartH = 200;
  const chartW = 700;
  const padding = 40;
  const plotW = chartW - padding * 2;
  const plotH = chartH - padding * 2;

  const points = history.map((h, i) => ({
    x: padding + (history.length > 1 ? (i / (history.length - 1)) * plotW : plotW / 2),
    y: padding + plotH - (h.percentage / maxScore) * plotH,
    ...h,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padding + plotH} L ${points[0].x} ${padding + plotH} Z`;

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="heading text-lg font-bold text-white">Quiz Score Trend</h3>
          <p className="text-xs text-slate-500 mt-1">Your performance over recent quizzes</p>
        </div>
        <TrendingUp size={18} className="text-emerald-400" />
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[500px]" style={{ height: '220px' }}>
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(139, 92, 246)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="rgb(139, 92, 246)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(139, 92, 246)" />
              <stop offset="100%" stopColor="rgb(34, 211, 238)" />
            </linearGradient>
          </defs>

          {[0, 25, 50, 75, 100].map(v => {
            const y = padding + plotH - (v / maxScore) * plotH;
            return (
              <g key={v}>
                <line x1={padding} y1={y} x2={chartW - padding} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="4" />
                <text x={padding - 8} y={y + 4} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="10">{v}%</text>
              </g>
            );
          })}

          <path d={areaD} fill="url(#scoreGradient)" />
          <path d={pathD} fill="none" stroke="url(#lineGradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" fill="#0b0d1b" stroke="rgb(139, 92, 246)" strokeWidth="2" />
              <text x={p.x} y={padding + plotH + 16} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="8">
                {p.topic?.split(' ')[0] || ''}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </Card>
  );
}

function SubjectTimeBreakdown({ subjectAnalytics }) {
  if (!subjectAnalytics || subjectAnalytics.length === 0) {
    return (
      <Card className="p-6 flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <PieChart size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-sm text-slate-500">No activity data yet</p>
          <p className="text-xs text-slate-600 mt-1">Study lessons, read PDFs, or take quizzes to see your breakdown</p>
        </div>
      </Card>
    );
  }

  const totalHours = subjectAnalytics.reduce((acc, curr) => acc + curr.hours, 0);

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="heading text-lg font-bold text-white flex items-center gap-2">
            <PieChart size={18} className="text-violet-400" />
            Subject-Wise Time Tracking
          </h3>
          <p className="text-xs text-slate-500 mt-1">Study time distribution by subject domain</p>
        </div>
        <span className="text-xs font-bold text-violet-300 bg-violet-500/15 px-3 py-1 rounded-xl border border-violet-500/30">
          Total: {totalHours.toFixed(1)} hrs
        </span>
      </div>

      <div className="space-y-4">
        {subjectAnalytics.map((item, idx) => {
          const pct = totalHours > 0 ? Math.round((item.hours / totalHours) * 100) : 0;
          return (
            <div key={idx} className="p-3.5 rounded-xl border border-white/5 bg-white/[0.02]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-white">{item.subject}</span>
                <div className="text-xs text-slate-400 font-medium">
                  <strong className="text-white">{item.hours} hrs</strong> ({pct}%)
                </div>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden mb-2">
                <div
                  className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{item.pagesCovered} PDF pages covered</span>
                <span>{item.quizzes} quizzes completed{item.quizzes > 0 ? ` (${item.avgScore}% avg)` : ''}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// GitHub-style activity heatmap calendar
function ActivityCalendar({ calendarData }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  if (!calendarData || calendarData.length === 0) {
    return (
      <Card className="p-6 flex items-center justify-center min-h-[200px]">
        <div className="text-center">
          <Calendar size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-sm text-slate-500">No activity data yet</p>
          <p className="text-xs text-slate-600 mt-1">Start studying to see your activity calendar</p>
        </div>
      </Card>
    );
  }

  // Build lookup map from calendar data
  const dayMap = {};
  calendarData.forEach(d => { dayMap[d.date] = d; });

  // Get max minutes for intensity calculation
  const maxMinutes = Math.max(...calendarData.map(d => d.minutes), 1);

  // Get intensity level (0-4)
  function getLevel(minutes) {
    if (minutes === 0) return 0;
    if (minutes <= maxMinutes * 0.25) return 1;
    if (minutes <= maxMinutes * 0.5) return 2;
    if (minutes <= maxMinutes * 0.75) return 3;
    return 4;
  }

  const levelColors = [
    'bg-white/[0.04]',           // 0: no activity
    'bg-violet-500/30',          // 1: light
    'bg-violet-500/50',          // 2: medium
    'bg-violet-400/70',          // 3: high
    'bg-gradient-to-br from-violet-400 to-cyan-400', // 4: max
  ];

  const levelBorders = [
    'border-white/[0.06]',
    'border-violet-500/40',
    'border-violet-500/50',
    'border-violet-400/60',
    'border-violet-400/70',
  ];

  // Build calendar grid for current view month
  const year = viewMonth.year;
  const month = viewMonth.month;
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0=Sun, 1=Mon, ...

  // Adjust to start on Monday
  const startOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Calculate total activity for this month
  const monthTotal = Array.from({ length: daysInMonth }, (_, i) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    return dayMap[dateStr]?.minutes || 0;
  }).reduce((a, b) => a + b, 0);

  const activeDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    return dayMap[dateStr]?.totalActivities || 0;
  }).filter(v => v > 0).length;

  function navigateMonth(delta) {
    setViewMonth(prev => {
      let newMonth = prev.month + delta;
      let newYear = prev.year;
      if (newMonth < 0) { newMonth = 11; newYear--; }
      if (newMonth > 11) { newMonth = 0; newYear++; }
      return { year: newYear, month: newMonth };
    });
  }

  const canGoForward = !(viewMonth.year === today.getFullYear() && viewMonth.month === today.getMonth());

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="heading text-lg font-bold text-white flex items-center gap-2">
            <Calendar size={18} className="text-cyan-400" />
            Activity Calendar
          </h3>
          <p className="text-xs text-slate-500 mt-1">Your daily study activity heatmap</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-cyan-300 bg-cyan-500/15 px-3 py-1 rounded-xl border border-cyan-500/30">
            {activeDays} active days
          </span>
        </div>
      </div>

      {/* Month navigation */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => navigateMonth(-1)}
          className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <h4 className="heading text-base font-bold text-white">
          {monthNames[month]} {year}
        </h4>
        <button
          onClick={() => navigateMonth(1)}
          disabled={!canGoForward}
          className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1.5 mb-2">
        {dayLabels.map(d => (
          <div key={d} className="text-center text-[10px] font-medium text-slate-600 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1.5 relative">
        {/* Empty cells for offset */}
        {Array.from({ length: startOffset }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square rounded-lg" />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const data = dayMap[dateStr] || { minutes: 0, quizzes: 0, lessons: 0, pdfs: 0, totalActivities: 0 };
          const level = getLevel(data.minutes);
          const isToday = dateStr === todayStr;
          const isFuture = new Date(dateStr) > today;

          return (
            <div
              key={day}
              className={`aspect-square rounded-lg border transition-all duration-200 cursor-pointer relative flex items-center justify-center
                ${isFuture ? 'opacity-20 cursor-default' : ''}
                ${isToday ? 'ring-2 ring-cyan-400/60 ring-offset-1 ring-offset-[#070812]' : ''}
                ${levelColors[level]} ${levelBorders[level]}
                ${!isFuture ? 'hover:scale-110 hover:z-10 hover:shadow-lg hover:shadow-violet-500/20' : ''}
              `}
              onMouseEnter={(e) => {
                if (!isFuture) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredDay({ dateStr, data, day });
                  setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                }
              }}
              onMouseLeave={() => setHoveredDay(null)}
            >
              <span className={`text-[11px] font-medium ${level > 0 ? 'text-white' : 'text-slate-600'} ${isToday ? 'text-cyan-300 font-bold' : ''}`}>
                {day}
              </span>
              {data.totalActivities > 0 && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-cyan-400" />
              )}
            </div>
          );
        })}
      </div>

      {/* Tooltip */}
      {hoveredDay && (
        <div
          className="fixed z-50 pointer-events-none animate-fade-in"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y - 8,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-[#0f1225] border border-violet-500/30 rounded-xl px-4 py-3 shadow-2xl shadow-violet-500/10 min-w-[180px]">
            <p className="text-xs font-bold text-white mb-2">
              {new Date(hoveredDay.dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Study time</span>
                <span className="text-cyan-300 font-semibold">
                  {hoveredDay.data.minutes >= 60
                    ? `${Math.floor(hoveredDay.data.minutes / 60)}h ${hoveredDay.data.minutes % 60}m`
                    : `${hoveredDay.data.minutes}m`}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Quizzes</span>
                <span className="text-violet-300 font-semibold">{hoveredDay.data.quizzes}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Lessons</span>
                <span className="text-emerald-300 font-semibold">{hoveredDay.data.lessons}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">PDFs read</span>
                <span className="text-amber-300 font-semibold">{hoveredDay.data.pdfs}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend & summary */}
      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map(l => (
            <div
              key={l}
              className={`w-3 h-3 rounded-sm border ${levelColors[l]} ${levelBorders[l]}`}
            />
          ))}
          <span>More</span>
        </div>
        <div className="text-[11px] text-slate-400">
          <span className="text-white font-semibold">
            {monthTotal >= 60 ? `${Math.floor(monthTotal / 60)}h ${monthTotal % 60}m` : `${monthTotal}m`}
          </span> total this month
        </div>
      </div>
    </Card>
  );
}

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);
  const [calendarData, setCalendarData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, qh, cal] = await Promise.all([
          api.getAnalyticsOverview(),
          api.getQuizHistory(),
          api.getAnalyticsCalendar(),
        ]);
        setOverview(ov);
        setQuizHistory(qh.history || []);
        setCalendarData(cal.calendar || []);
      } catch {
        setOverview({
          totalQuizzes: 0,
          averageScore: 0,
          currentStreak: 0,
          totalStudyHours: 0,
          lessonsCompleted: 0,
          totalLessons: 0,
          pagesCovered: 0,
          docsRead: 0,
          rank: 'New Learner',
          subjectAnalytics: [],
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="mx-auto text-violet-400 animate-pulse" size={40} />
          <p className="text-white mt-4 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] p-5 lg:p-8 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading text-3xl md:text-4xl font-bold text-white mb-2">
            Learning Analytics
          </h1>
          <p className="text-slate-400">Subject-wise time tracking, quiz score trends, and PDF page progress.</p>
        </div>

        {/* Top Stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-8">
          <StatCard
            icon={BrainCircuit}
            label="Quizzes Completed"
            value={String(overview?.totalQuizzes || 0)}
            meta="All time"
            tone="bg-violet-400/15 text-violet-300"
          />
          <StatCard
            icon={Target}
            label="Average Score"
            value={`${overview?.averageScore || 0}%`}
            meta={overview?.averageScore >= 70 ? '↑ Above average' : overview?.averageScore > 0 ? '↓ Keep practicing' : 'No quizzes yet'}
            tone="bg-cyan-400/15 text-cyan-300"
          />
          <StatCard
            icon={FileText}
            label="PDF Pages Covered"
            value={`${overview?.pagesCovered || 0} pages`}
            meta={`${overview?.docsRead || 0} documents read`}
            tone="bg-amber-400/15 text-amber-300"
          />
          <StatCard
            icon={Clock}
            label="Total Study Time"
            value={`${overview?.totalStudyHours || 0}h`}
            meta="Subject-wise tracked"
            tone="bg-emerald-400/15 text-emerald-300"
          />
        </div>

        {/* Activity Calendar — Full Width */}
        <div className="mb-8">
          <ActivityCalendar calendarData={calendarData} />
        </div>

        {/* Subject-Wise Time Tracking Breakdown + Quiz Trend */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <SubjectTimeBreakdown subjectAnalytics={overview?.subjectAnalytics || []} />
          <ScoreTrendChart history={quizHistory} />
        </div>
      </div>
    </div>
  );
}
