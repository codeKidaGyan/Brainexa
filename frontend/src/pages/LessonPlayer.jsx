import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { PlayCircle, FileText, MessageSquare, CheckCircle, ArrowLeft, BookmarkPlus, Sparkles } from 'lucide-react';
import { Button } from '../components/UI';
import { api } from '../lib/api';

export default function LessonPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // FIX: Added missing state declarations
  const [course, setCourse] = useState(null);
  const [doubtInput, setDoubtInput] = useState('');
  
  const [activeTab, setActiveTab] = useState('overview');
  // Initialize as null, will set dynamically when course loads
  const [currentVideo, setCurrentVideo] = useState(null);
  const [savedNotes, setSavedNotes] = useState([
    { id: 1, text: 'Remember to practice for memory efficiency.', time: '10:15 AM' }
  ]);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const watchStartRef = useRef(Date.now());
  const prevVideoRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSaveNote = () => {
    if (!newNoteText.trim()) return;
    setSavedNotes([{ id: Date.now(), text: newNoteText.trim(), time: 'Just now' }, ...savedNotes]);
    setNewNoteText('');
    setShowNoteInput(false);
    showToast('Note saved successfully!');
  };

  // Track time spent watching when video changes or component unmounts
  const sendWatchTime = (videoTitle) => {
    const elapsed = Math.round((Date.now() - watchStartRef.current) / 60000);
    if (elapsed > 0 && videoTitle) {
      api.trackActivity('lesson_watch', elapsed, {
        courseId: Number(id) || 1,
        lessonTitle: videoTitle,
        category: course?.title || 'Course',
      }).catch(() => {});
    }
  };

  // When video changes, track the previous video's watch time
  useEffect(() => {
    if (currentVideo && prevVideoRef.current && prevVideoRef.current !== currentVideo.title) {
      sendWatchTime(prevVideoRef.current);
    }
    if (currentVideo) {
      prevVideoRef.current = currentVideo.title;
      watchStartRef.current = Date.now();
    }
  }, [currentVideo?.title]);

  // Track on unmount (user navigates away)
  useEffect(() => {
    return () => {
      sendWatchTime(prevVideoRef.current || currentVideo?.title);
    };
  }, []);

  const handleToggleComplete = () => {
    if (!isCompleted && currentVideo) {
      // Track activity when marking complete
      sendWatchTime(currentVideo.title);
      watchStartRef.current = Date.now(); // reset timer
    }
    setIsCompleted(!isCompleted);
    showToast(!isCompleted ? 'Lesson marked as completed! 🎉' : 'Lesson marked as incomplete.');
  };

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const data = await api.getCourse(id || '1');
        setCourse(data.course);
        // FIX: Set the first video dynamically based on the fetched course
        if (data.course?.sections?.[0]?.lessons?.[0]) {
          const firstLesson = data.course.sections[0].lessons[0];
          setCurrentVideo({ title: firstLesson.title, youtubeId: firstLesson.youtubeId });
        }
      } catch (err) {
        console.error("Failed to load course", err);
      }
    };
    loadCourse();
  }, [id]);

  const handleAskDoubt = () => {
    if (!doubtInput.trim() || !currentVideo) return;
    navigate('/doubts', {
      state: {
        context: `Context from lesson "${currentVideo.title}": ${doubtInput}`
      }
    });
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
      {/* Left Column: Player Area */}
      <div className="flex-grow flex flex-col border-r border-white/10 overflow-y-auto custom-scrollbar">
        
        {/* Top bar */}
        <div className="h-14 border-b border-white/10 flex items-center px-6 bg-[#0b0d1b] flex-shrink-0">
          <Link to={`/courses/${id || 1}`} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors">
            <ArrowLeft size={16} />
            Back to Course
          </Link>
          <div className="mx-4 w-px h-6 bg-white/10"></div>
          <h2 className="text-sm font-semibold text-white line-clamp-1">{course?.title || 'Course Player'}</h2>
        </div>

        {/* Playable Video Player */}
        <div className="w-full aspect-video bg-black relative flex items-center justify-center border-b border-white/10">
          {currentVideo ? (
            <iframe 
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${currentVideo.youtubeId}?autoplay=1&modestbranding=1&rel=0`} 
              title={currentVideo.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="text-slate-500 animate-pulse">Loading video...</div>
          )}
        </div>

        {/* Below Player Content */}
        <div className="p-6 md:p-8 bg-[#070812]">
          <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4">
            <div>
              <h1 className="heading text-2xl md:text-3xl font-bold text-white mb-2">{currentVideo?.title || 'Loading...'}</h1>
              <p className="text-slate-400 text-sm">Instructor: {course?.instructorName || 'Instructor'}</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setShowNoteInput(!showNoteInput)} variant="secondary" className="text-xs md:text-sm">
                <BookmarkPlus size={16} />
                {showNoteInput ? 'Cancel' : 'Save Note'}
              </Button>
              <Button
                onClick={handleToggleComplete}
                className={`text-xs md:text-sm transition-all ${isCompleted ? 'bg-emerald-500 hover:bg-emerald-400 text-white' : ''}`}
              >
                <CheckCircle size={16} />
                {isCompleted ? 'Completed ✓' : 'Mark Complete'}
              </Button>
            </div>
          </div>

          {/* Toast Notification Banner */}
          {toastMessage && (
            <div className="mb-6 p-3 bg-violet-500/20 border border-violet-500/40 rounded-xl text-xs font-semibold text-violet-300 flex items-center gap-2 animate-fade-in">
              <CheckCircle size={14} className="text-emerald-400" />
              {toastMessage}
            </div>
          )}

          {/* Interactive Note Input Widget */}
          {showNoteInput && (
            <div className="mb-8 p-4 bg-white/5 border border-white/10 rounded-2xl animate-fade-in">
              <h4 className="text-xs font-bold text-white mb-2">Add Note for "{currentVideo?.title}"</h4>
              <textarea
                rows={3}
                placeholder="Type your study notes here..."
                value={newNoteText}
                onChange={e => setNewNoteText(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-violet-400/50 mb-3"
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setShowNoteInput(false)} className="text-xs">Cancel</Button>
                <Button onClick={handleSaveNote} className="text-xs">Save Note</Button>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-white/10 gap-8 mb-6">
            <button 
              className={`pb-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'overview' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`pb-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'ai-tutor' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-400 hover:text-white'}`}
              onClick={() => setActiveTab('ai-tutor')}
            >
              <MessageSquare size={16} />
              Ask AI Tutor
            </button>
          </div>

          <div className="text-slate-300">
            {activeTab === 'overview' ? (
              <div className="space-y-6 animate-fade-in">
                <p className="leading-relaxed">
                  {course?.description || 'Watch the video above to master this concept.'}
                </p>

                {/* Recommended Videos List */}
                {course?.recommendedVideos && course.recommendedVideos.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Sparkles className="text-violet-400" size={18} />
                      Playable Recommended Videos
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {course.recommendedVideos.map(rec => (
                        <div 
                          key={rec.id}
                          onClick={() => setCurrentVideo({ title: rec.title, youtubeId: rec.youtubeId })}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${currentVideo?.youtubeId === rec.youtubeId ? 'bg-violet-500/15 border-violet-500/40 text-white' : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'}`}
                        >
                          <PlayCircle className="text-violet-400 flex-shrink-0" size={20} />
                          <div className="min-w-0 flex-grow">
                            <p className="text-sm font-medium line-clamp-1">{rec.title}</p>
                            <p className="text-xs text-slate-500">{rec.channel} • {rec.duration}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#0b0d1b] border border-white/10 rounded-2xl p-6 h-[350px] flex flex-col animate-fade-in">
                <div className="flex-grow flex flex-col gap-4 overflow-y-auto custom-scrollbar mb-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
                      <MessageSquare size={14} className="text-white" />
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-slate-200 rounded-tl-none max-w-[80%]">
                      Hello! Have any doubts about <strong>{currentVideo?.title}</strong>? Ask me anything and I'll clear it for you!
                    </div>
                  </div>
                </div>
                <div className="relative mt-auto">
                  <input 
                    type="text" 
                    placeholder="Ask a doubt about this lesson..." 
                    value={doubtInput}
                    onChange={(e) => setDoubtInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAskDoubt()}
                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3.5 px-4 pr-16 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all" 
                  />
                  <button 
                    onClick={handleAskDoubt}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-violet-500 text-white rounded-lg p-2 hover:bg-violet-400 transition-colors"
                  >
                    <ArrowLeft size={16} className="rotate-180" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Curriculum Sidebar */}
      <div className="w-full lg:w-96 flex-shrink-0 bg-[#0b0d1b] overflow-y-auto custom-scrollbar hidden lg:block border-l border-white/10">
        <div className="p-5 border-b border-white/10 sticky top-0 bg-[#0b0d1b] z-10">
          <h3 className="font-bold text-white text-lg">Course Content</h3>
        </div>
        
        <div className="divide-y divide-white/5">
          {course?.sections?.map((section, idx) => (
            <div key={idx}>
              <div className="px-5 py-4 bg-white/[0.02]">
                <h4 className="text-sm font-semibold text-white mb-1.5">{section.title}</h4>
                <div className="text-xs font-medium text-slate-500">1 / {section.lessons.length} completed</div>
              </div>
              <div className="divide-y divide-white/5">
                {section.lessons.map(lesson => (
                  <div 
                    key={lesson.id || lesson.title} 
                    onClick={() => {
                      if (lesson.type === 'video') {
                        setCurrentVideo({ title: lesson.title, youtubeId: lesson.youtubeId });
                      } else if (lesson.type === 'quiz') {
                        navigate('/quizzes');
                      }
                    }}
                    className={`p-5 flex gap-4 cursor-pointer transition-colors ${currentVideo?.title === lesson.title ? 'bg-violet-500/10 relative' : 'hover:bg-white/5'}`}
                  >
                    {currentVideo?.title === lesson.title && <div className="absolute left-0 top-0 bottom-0 w-1 bg-violet-500"></div>}
                    <div className="mt-0.5">
                      {lesson.completed ? (
                        <CheckCircle size={18} className="text-emerald-400" />
                      ) : lesson.type === 'video' ? (
                        <PlayCircle size={18} className={currentVideo?.title === lesson.title ? 'text-violet-400' : 'text-slate-500'} />
                      ) : (
                        <FileText size={18} className="text-violet-400" />
                      )}
                    </div>
                    <div className="flex-grow">
                      <div className={`text-sm mb-1.5 leading-snug ${currentVideo?.title === lesson.title ? 'text-violet-300 font-semibold' : 'text-slate-300'}`}>
                        {lesson.title}
                      </div>
                      <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                        {lesson.type === 'video' ? 'Video' : 'Quiz'} • {lesson.duration}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
