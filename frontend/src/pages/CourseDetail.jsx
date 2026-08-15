import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, Users, PlayCircle, FileText, BookOpen, Sparkles, X, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const data = await api.getCourse(id);
        setCourse(data.course);
      } catch {
        // Fallback mock
        setCourse({
          id: id || '1',
          title: 'Advanced React Patterns & Next.js',
          description: 'Master modern React by building a production-ready application. Learn about Server Components, Suspense, and advanced state management patterns.',
          instructorName: 'Sarah Jenkins',
          thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80',
          category: 'Web Development',
          difficulty: 'Advanced',
          rating: '4.8',
          reviews: 1240,
          students: 5400,
          duration: '12h 30m',
          recommendedVideos: [
            { id: 'rv1', title: 'React Server Components Explained', youtubeId: 'TQQPAU21ZUw', duration: '28:15', channel: 'Jack Herrington' },
            { id: 'rv2', title: 'React 18 Suspense and Transitions', youtubeId: 'pj5N-Khihgc', duration: '16:42', channel: 'Codevolution' },
            { id: 'rv3', title: 'Next.js 14 Full Tutorial', youtubeId: 'wm5gMKuwSYk', duration: '3:44:00', channel: 'JavaScript Mastery' },
            { id: 'rv4', title: 'Advanced React Hooks Patterns', youtubeId: 'TNhaISOUy6Q', duration: '25:14', channel: 'Traversy Media' },
          ],
          sections: [
            {
              title: 'Section 1: Modern React Fundamentals',
              lessons: [
                { title: 'Understanding React 18 Features', duration: '15:20', type: 'video', youtubeId: 'TQQPAU21ZUw' },
                { title: 'The new useHook pattern', duration: '22:10', type: 'video', youtubeId: 'pj5N-Khihgc' },
                { title: 'Fundamentals Practice Quiz', duration: '10:00', type: 'quiz' }
              ]
            },
            {
              title: 'Section 2: Next.js App Router & Server Architecture',
              lessons: [
                { title: 'Routing Basics & Layout Hierarchy', duration: '18:45', type: 'video', youtubeId: 'wm5gMKuwSYk' },
                { title: 'Server vs Client Components Deep Dive', duration: '25:30', type: 'video', youtubeId: 'TNhaISOUy6Q' },
                { title: 'Data Fetching Strategies & Caching', duration: '30:15', type: 'video', youtubeId: 'bMknfKXIFA8' }
              ]
            }
          ]
        });
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  if (loading || !course) {
    return (
      <div className="min-h-screen bg-[#070812] flex items-center justify-center text-slate-400">
        Loading course details...
      </div>
    );
  }

  const thumb = course.thumbnailUrl || course.thumbnail || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80';

  return (
    <div className="min-h-screen bg-[#070812] text-slate-200">
      {/* Hero Banner */}
      <div className="relative w-full py-16 md:py-20 border-b border-white/10 bg-[#090b19] overflow-hidden">
        <div className="absolute inset-0">
          <img src={thumb} alt={course.title} className="w-full h-full object-cover opacity-15 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070812] via-[#070812]/80 to-transparent"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-violet-500/20 text-violet-300 rounded-full text-xs font-semibold border border-violet-500/30">
              {course.branch || course.category || 'Engineering'}
            </span>
            <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 rounded-full text-xs font-semibold border border-cyan-500/30">
              {course.difficulty || 'All Levels'}
            </span>
            <span className="text-xs text-slate-400">
              Instructor: <strong className="text-white">{course.instructorName || 'Expert Faculty'}</strong>
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4 max-w-4xl leading-tight">
            {course.title}
          </h1>

          <p className="text-sm md:text-base text-slate-300 max-w-3xl mb-8 leading-relaxed">
            {course.description}
          </p>
          
          <div className="flex flex-wrap items-center gap-6 text-xs md:text-sm text-slate-300 mb-8">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <span className="font-bold text-white">{course.rating || '4.9'}</span>
              <span className="text-slate-500">({course.reviews || 420} reviews)</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400" />
              <span>{(course.students || 2450).toLocaleString()} learners</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>{course.duration || '15h 30m'}</span>
            </div>
          </div>

          {/* Direct Start Action in Hero */}
          <div className="flex flex-wrap items-center gap-4">
            <Link 
              to={`/learn/${course.id}`}
              className="inline-flex items-center gap-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold px-7 py-3.5 rounded-2xl shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 transition-all duration-200 text-sm active:scale-[0.98]"
            >
              <PlayCircle className="w-5 h-5 fill-white/20" />
              <span>Start Watching Course</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white font-semibold px-5 py-3.5 rounded-2xl border border-white/10 transition-all text-sm"
            >
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Generate AI Quiz for this Subject</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Video Modal if activeVideo is selected */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-900">
              <h3 className="font-semibold text-white text-sm line-clamp-1">{activeVideo.title}</h3>
              <button
                onClick={() => setActiveVideo(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="aspect-video w-full">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&modestbranding=1&rel=0`}
                title={activeVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Full-Width Content */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-12 space-y-12">
        
        {/* Playable Recommended Videos */}
        {course.recommendedVideos && course.recommendedVideos.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-violet-400" />
                  Instant Play Lectures & Tutorials
                </h2>
                <p className="text-xs text-slate-400 mt-1">Click to play any lecture right inside the video player</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {course.recommendedVideos.map(video => (
                <div 
                  key={video.id}
                  onClick={() => setActiveVideo(video)}
                  className="group bg-[#0d1023] border border-white/10 hover:border-violet-500/50 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between hover:bg-white/[0.04]"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center flex-shrink-0 group-hover:bg-violet-500/25 transition-colors">
                      <PlayCircle className="w-5 h-5 text-violet-400" />
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-semibold text-white text-xs md:text-sm line-clamp-2 group-hover:text-violet-300 transition-colors">
                        {video.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{video.channel}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-white/5">
                    <span>{video.duration}</span>
                    <span className="text-violet-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">Play ▶</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Course Curriculum */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                Course Curriculum & Modules
              </h2>
              <p className="text-xs text-slate-400 mt-1">Structured syllabus with complete video lectures</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {course.sections?.map((section, idx) => (
              <div key={idx} className="bg-[#0d1023] border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 bg-white/[0.02] border-b border-white/5 flex justify-between items-center">
                  <h3 className="font-semibold text-white text-sm md:text-base">{section.title}</h3>
                  <span className="text-xs text-slate-400 font-mono bg-white/5 px-2.5 py-1 rounded-lg">
                    {section.lessons.length} lessons
                  </span>
                </div>
                <div className="divide-y divide-white/5">
                  {section.lessons.map((lesson, lIdx) => (
                    <Link 
                      to={`/learn/${course.id}`} 
                      key={lIdx} 
                      className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.03] transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        {lesson.type === 'video' ? (
                          <div className="w-8 h-8 rounded-lg bg-cyan-400/10 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-400/20">
                            <PlayCircle className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-purple-400/10 flex items-center justify-center text-purple-400 group-hover:bg-purple-400/20">
                            <FileText className="w-4 h-4" />
                          </div>
                        )}
                        <span className="text-xs md:text-sm text-slate-300 group-hover:text-white transition-colors font-medium">
                          {lesson.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500">{lesson.duration}</span>
                        <span className="text-xs text-violet-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                          Watch ➔
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
