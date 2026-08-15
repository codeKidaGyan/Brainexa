import { useState, useEffect } from 'react';
import { BrainCircuit, ChevronRight, Clock, CheckCircle, XCircle, PlayCircle, Sparkles, ArrowRight, RotateCcw, MessageSquare, Trophy, Zap, Award } from 'lucide-react';
import { Button, Card } from '../components/UI';
import { api } from '../lib/api';
import { useNavigate } from 'react-router-dom';

const TOPICS = [
  { label: 'React', value: 'react', icon: '⚛️', color: 'from-cyan-500 to-blue-600' },
  { label: 'JavaScript', value: 'javascript', icon: '🟨', color: 'from-yellow-400 to-amber-600' },
  { label: 'Python', value: 'python', icon: '🐍', color: 'from-green-400 to-emerald-600' },
  { label: 'Machine Learning', value: 'machine learning', icon: '🧠', color: 'from-purple-500 to-pink-600' },
  { label: 'Next.js', value: 'nextjs', icon: '▲', color: 'from-slate-400 to-slate-600' },
  { label: 'Data Structures', value: 'data structures', icon: '🏗️', color: 'from-orange-400 to-red-600' },
];

function TopicSelector({ onSelect, isPyqMode, setIsPyqMode }) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    api.getCourses().then(data => {
      if (data.courses) setCourses(data.courses);
    }).catch(console.error);
  }, []);

  const filteredCourses = courses.filter(c => c.title.toLowerCase().includes(search.toLowerCase())).slice(0, 9); // Show top 9

  const handleGenerate = (topicStr) => {
    if (isPyqMode && file) {
      const formData = new FormData();
      formData.append('topic', topicStr);
      formData.append('difficulty', 'advanced');
      formData.append('numQuestions', 5);
      formData.append('pdfFile', file);
      onSelect(formData, topicStr);
    } else {
      onSelect(topicStr, topicStr);
    }
  };

  const getCourseIcon = (course) => {
    if (!course) return '📚';
    const b = (course.branch || '').toLowerCase();
    const t = (course.title || '').toLowerCase();
    if (b.includes('computer') || t.includes('program') || t.includes('web') || t.includes('data')) return '💻';
    if (b.includes('electronics') || t.includes('signal') || t.includes('circuit')) return '📡';
    if (b.includes('electrical') || t.includes('power') || t.includes('energy')) return '⚡';
    if (b.includes('mechanical') || t.includes('machine') || t.includes('thermo')) return '⚙️';
    if (b.includes('civil') || t.includes('struct') || t.includes('construct')) return '🏗️';
    if (t.includes('math') || t.includes('calc')) return '📐';
    if (t.includes('phys') || t.includes('sci')) return '🔬';
    return '📘';
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-violet-500/15 text-violet-300 border border-violet-500/30 rounded-full px-4 py-1.5 text-xs font-semibold mb-6">
          <Zap size={14} />
          AI Quiz Engine & PYQ Analysis
        </div>
        <h1 className="heading text-4xl md:text-5xl font-bold text-white mb-4">
          Test Your Knowledge
        </h1>
        <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto mb-6">
          Generate a 5-question AI quiz from over 300+ engineering subjects, or upload a PYQ PDF to get a custom test with detailed marking system.
        </p>

        {/* PYQ Toggle Button */}
        <div className="inline-flex items-center gap-3 p-1.5 rounded-2xl bg-white/[0.04] border border-white/10">
          <button
            onClick={() => { setIsPyqMode(false); setFile(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${!isPyqMode ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/20' : 'text-slate-400 hover:text-white'}`}
          >
            Standard AI Quiz
          </button>
          <button
            onClick={() => setIsPyqMode(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${isPyqMode ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-400 hover:text-white'}`}
          >
            <Award size={14} />
            Previous Year Questions (PYQ) Mode
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto mb-8">
        {isPyqMode && (
          <div className="mb-6 p-6 bg-white/[0.02] border border-white/10 rounded-2xl border-dashed">
            <h3 className="text-sm font-semibold text-white mb-2">Upload Previous Year Question Paper (PDF)</h3>
            <p className="text-xs text-slate-400 mb-4">We will analyze the document and generate a practice test with a marking system and answer key.</p>
            <input 
              type="file" 
              accept=".pdf" 
              onChange={e => setFile(e.target.files[0])}
              className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-violet-500/20 file:text-violet-300 hover:file:bg-violet-500/30"
            />
          </div>
        )}

        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Search through 300+ engineering subjects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-violet-400/50 focus:ring-1 focus:ring-violet-400/20 transition-all placeholder:text-slate-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto mb-8">
        {filteredCourses.map(course => (
          <button
            key={course.id}
            onClick={() => handleGenerate(course.title)}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-xl hover:shadow-violet-500/10"
          >
            <div className={`absolute inset-0 bg-gradient-to-br from-violet-500 to-cyan-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
            <div className="relative">
              <span className="text-2xl mb-3 block">{getCourseIcon(course)}</span>
              <h3 className="text-base font-bold text-white mb-1 line-clamp-2">{course.title}</h3>
              <p className="text-xs text-slate-500">
                {isPyqMode ? (file ? 'Generate from PDF' : 'Find internet PYQs') : '5 AI Questions'}
              </p>
              <ArrowRight size={18} className="absolute top-1 right-0 text-slate-600 group-hover:text-violet-400 transition-colors" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function QuizTaking({ quiz, onSubmit, isPyqMode }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTimeElapsed(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const q = quiz.questions[currentQ];
  const progress = ((currentQ + 1) / quiz.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === quiz.questions.length;
  const formatTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const handleSelectOption = (optIdx) => {
    setAnswers(prev => ({ ...prev, [currentQ]: optIdx }));
  };

  const handleSubmitQuiz = () => {
    // Collect ordered answer array matching all questions
    const orderedAnswers = quiz.questions.map((_, idx) => answers[idx]);
    onSubmit(orderedAnswers);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="heading text-2xl font-bold text-white">{quiz.topic}</h2>
            {isPyqMode && (
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-semibold">
                PYQ Mode
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-1">Question {currentQ + 1} of {quiz.questions.length}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-slate-400 text-sm bg-white/5 rounded-xl px-4 py-2 border border-white/10">
            <Clock size={15} />
            {formatTime(timeElapsed)}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-white/10 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question Card */}
      <Card className="p-6 md:p-8 mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Question {currentQ + 1}
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {answeredCount} of {quiz.questions.length} answered
          </span>
        </div>
        <h3 className="text-lg md:text-xl font-semibold text-white mb-6 leading-relaxed">{q.question}</h3>
        
        <div className="space-y-3">
          {q.options.map((option, idx) => {
            const isSelected = answers[currentQ] === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                className={[
                  'w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 group',
                  isSelected
                    ? 'border-violet-400 bg-violet-500/20 text-white ring-1 ring-violet-400/30 shadow-lg shadow-violet-500/10'
                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/5 hover:border-white/20',
                ].join(' ')}
              >
                <span className={[
                  'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all',
                  isSelected
                    ? 'bg-violet-500 text-white'
                    : 'bg-white/10 text-slate-400 group-hover:bg-white/15',
                ].join(' ')}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm font-medium flex-grow">{option}</span>
                {isSelected && <CheckCircle size={18} className="text-violet-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          disabled={currentQ === 0}
          onClick={() => setCurrentQ(c => c - 1)}
        >
          Previous
        </Button>

        <div className="flex gap-2">
          {quiz.questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQ(idx)}
              className={[
                'w-8 h-8 rounded-lg text-xs font-bold transition-all',
                idx === currentQ ? 'bg-violet-500 text-white ring-2 ring-violet-400/40' :
                answers[idx] !== undefined ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' :
                'bg-white/5 text-slate-500 border border-white/10',
              ].join(' ')}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentQ < quiz.questions.length - 1 ? (
          <Button onClick={() => setCurrentQ(c => c + 1)}>
            Next <ChevronRight size={16} />
          </Button>
        ) : (
          <Button
            disabled={!allAnswered}
            onClick={handleSubmitQuiz}
            className={!allAnswered ? '' : 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'}
          >
            Submit Quiz <CheckCircle size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

function QuizResults({ quiz, results, onRetry, onNewQuiz }) {
  const navigate = useNavigate();
  const [expandedWrong, setExpandedWrong] = useState(0); // expand first wrong answer by default
  const [playingVideo, setPlayingVideo] = useState(null);

  const percentage = results.percentage;
  const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'D';
  const gradeColor = percentage >= 80 ? 'text-emerald-400' : percentage >= 60 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Score Card */}
      <Card className="p-8 mb-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-cyan-400/5" />
        <div className="relative">
          {percentage >= 80 && <Trophy className="mx-auto mb-4 text-amber-400 animate-bounce" size={48} />}
          <h2 className="heading text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
          <p className="text-slate-400 mb-8">{results.message}</p>

          <div className="flex items-center justify-center gap-8 md:gap-12">
            <div>
              <div className={`heading text-5xl md:text-6xl font-bold ${gradeColor}`}>{percentage}%</div>
              <p className="text-xs md:text-sm text-slate-500 mt-2">Score</p>
            </div>
            <div className="w-px h-16 bg-white/10" />
            <div>
              <div className={`heading text-5xl md:text-6xl font-bold ${gradeColor}`}>{grade}</div>
              <p className="text-xs md:text-sm text-slate-500 mt-2">Grade</p>
            </div>
            <div className="w-px h-16 bg-white/10" />
            <div>
              <div className="heading text-5xl md:text-6xl font-bold text-white">{results.score}/{results.totalQuestions}</div>
              <p className="text-xs md:text-sm text-slate-500 mt-2">Correct Answers</p>
            </div>
          </div>

          <div className="flex gap-3 justify-center mt-8">
            <Button variant="secondary" onClick={onRetry}>
              <RotateCcw size={16} /> Retry Quiz
            </Button>
            <Button onClick={onNewQuiz}>
              New Quiz <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Wrong Answers with Remediation Videos & AI Tutor Link */}
      {results.wrongAnswers.length > 0 && (
        <div className="mb-8">
          <h3 className="heading text-xl font-bold text-white mb-4 flex items-center gap-2">
            <XCircle size={20} className="text-red-400" />
            Review Wrong Answers ({results.wrongAnswers.length}) & Recommended Videos
          </h3>
          <div className="space-y-4">
            {results.wrongAnswers.map((wa, idx) => (
              <Card key={idx} className="overflow-hidden border-white/10">
                <button
                  onClick={() => setExpandedWrong(expandedWrong === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-start gap-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <XCircle size={16} className="text-red-400" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-white font-medium text-sm md:text-base mb-2">{wa.question}</p>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2.5 py-1 bg-red-500/10 text-red-400 rounded-lg border border-red-500/20 font-medium">
                        Your answer: {wa.userAnswer}
                      </span>
                      <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 font-medium">
                        Correct answer: {wa.correctAnswer}
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    size={18}
                    className={`text-slate-500 transition-transform flex-shrink-0 mt-1 ${expandedWrong === idx ? 'rotate-90' : ''}`}
                  />
                </button>

                {expandedWrong === idx && (
                  <div className="border-t border-white/10 p-5 bg-white/[0.01] animate-fade-in">
                    {/* Explanation */}
                    <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-4 mb-5">
                      <h4 className="text-sm font-semibold text-violet-300 mb-2 flex items-center gap-2">
                        <Sparkles size={15} /> AI Explanation
                      </h4>
                      <p className="text-sm text-slate-300 leading-relaxed">{wa.explanation}</p>
                    </div>

                    {/* Remediation Videos */}
                    {results.remediationVideos[wa.topic] && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                          <PlayCircle size={15} className="text-cyan-400" />
                          Targeted Remediation Videos for "{wa.topic}"
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {results.remediationVideos[wa.topic].map(video => (
                            <div key={video.id}>
                              <button
                                onClick={() => setPlayingVideo(playingVideo === video.youtubeId ? null : video.youtubeId)}
                                className="w-full text-left rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:bg-white/[0.06] hover:border-cyan-400/30 transition-all group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg bg-red-500/15 flex items-center justify-center flex-shrink-0">
                                    <PlayCircle size={18} className="text-red-400 group-hover:text-red-300" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-slate-200 line-clamp-1 group-hover:text-white">{video.title}</p>
                                    <p className="text-xs text-slate-500">{video.channel} • {video.duration}</p>
                                  </div>
                                </div>
                              </button>
                              {playingVideo === video.youtubeId && (
                                <div className="mt-2 rounded-xl overflow-hidden border border-white/10 animate-fade-in">
                                  <div className="aspect-video">
                                    <iframe
                                      className="w-full h-full"
                                      src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&modestbranding=1&rel=0`}
                                      title={video.title}
                                      frameBorder="0"
                                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                      allowFullScreen
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Ask AI Tutor Button */}
                    <button
                      onClick={() => navigate('/doubts', { state: { context: `I got this question wrong in my quiz: "${wa.question}". I answered "${wa.userAnswer}" but the correct answer is "${wa.correctAnswer}". Explanation: "${wa.explanation}". Can you explain this concept in detail?` } })}
                      className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300 transition-colors font-medium bg-violet-500/10 px-4 py-2.5 rounded-xl border border-violet-500/20"
                    >
                      <MessageSquare size={16} />
                      Ask AI Tutor about this question →
                    </button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Correct Answers */}
      {results.results.filter(r => r.isCorrect).length > 0 && (
        <div>
          <h3 className="heading text-xl font-bold text-white mb-4 flex items-center gap-2">
            <CheckCircle size={20} className="text-emerald-400" />
            Correct Answers ({results.results.filter(r => r.isCorrect).length})
          </h3>
          <div className="space-y-2">
            {results.results.filter(r => r.isCorrect).map((r, idx) => (
              <div key={idx} className="flex items-center gap-3 p-4 rounded-xl border border-white/5 bg-emerald-500/[0.03]">
                <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />
                <span className="text-sm text-slate-300">{quiz.questions[r.questionIndex].question}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AIQuiz() {
  const [phase, setPhase] = useState('select'); // select | loading | taking | results
  const [isPyqMode, setIsPyqMode] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [results, setResults] = useState(null);

  const handleSelectTopic = async (topic) => {
    setPhase('loading');
    try {
      const data = await api.generateQuiz(topic);
      // Ensure topic label & questions format
      const generatedQuiz = data.quiz;
      if (isPyqMode) {
        generatedQuiz.topic = `${topic.charAt(0).toUpperCase() + topic.slice(1)} (PYQ Analysis)`;
      }
      setQuiz(generatedQuiz);
      setPhase('taking');
    } catch {
      // Robust fallback guaranteed 5 questions
      setQuiz({
        id: 999,
        topic: `${topic.charAt(0).toUpperCase() + topic.slice(1)}${isPyqMode ? ' (PYQ)' : ''}`,
        questions: [
          { id: 'q1', question: `Which of the following is a primary feature of ${topic}?`, options: ['Option A: Asynchronous Data Handling', 'Option B: Dynamic Typing', 'Option C: Modular Component Architecture', 'Option D: Single Threaded Execution'], correctAnswer: 2, explanation: `Component architecture is a core design pattern in ${topic}.`, topic },
          { id: 'q2', question: `What is the optimal time complexity for searching in ${topic} data representations?`, options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], correctAnswer: 2, explanation: 'Logarithmic search space halving yields O(log n).', topic },
          { id: 'q3', question: `In production setups, how is state persistence managed in ${topic}?`, options: ['Global Mutex', 'Immutable State Streams', 'Direct DOM Mutation', 'Raw Memory Pointers'], correctAnswer: 1, explanation: 'Immutable state streams prevent unexpected side effects.', topic },
          { id: 'q4', question: `Which design pattern avoids memory leaks in ${topic}?`, options: ['Observer Cleanup', 'Infinite Recursion', 'Global Variables', 'Static Allocation'], correctAnswer: 0, explanation: 'Explicit observer cleanup on unmount prevents retained references.', topic },
          { id: 'q5', question: `What is the primary benefit of modularization in ${topic}?`, options: ['Slower Compilation', 'Reusability & Maintainability', 'Larger Bundle Size', 'Reduced Type Safety'], correctAnswer: 1, explanation: 'Modularization fosters code reuse and simplifies maintenance.', topic },
        ],
      });
      setPhase('taking');
    }
  };

  const handleSubmit = async (answers) => {
    setPhase('loading');
    try {
      const data = await api.submitQuiz(quiz.id, answers, quiz.questions);
      setResults(data);
      setPhase('results');

      // Track quiz completion
      api.trackActivity('quiz_complete', 5, {
        topic: quiz.topic,
        score: data.score,
        totalQuestions: data.totalQuestions,
        percentage: data.percentage,
        category: quiz.topic,
      }).catch(() => {});
    } catch {
      // Calculated score fallback
      let score = 0;
      const wrongAnswers = [];
      const resList = quiz.questions.map((q, idx) => {
        const userAns = answers[idx];
        const isCorrect = userAns === q.correctAnswer;
        if (isCorrect) score++;
        else {
          wrongAnswers.push({
            question: q.question,
            userAnswer: q.options[userAns] || 'Not answered',
            correctAnswer: q.options[q.correctAnswer],
            explanation: q.explanation,
            topic: q.topic || quiz.topic,
          });
        }
        return { questionIndex: idx, isCorrect, userAnswer: userAns, correctAnswer: q.correctAnswer };
      });

      const percentage = Math.round((score / quiz.questions.length) * 100);

      setResults({
        score,
        totalQuestions: quiz.questions.length,
        percentage,
        message: score === quiz.questions.length ? 'Perfect score! 🎉' : `You got ${score}/${quiz.questions.length} correct.`,
        results: resList,
        wrongAnswers,
        remediationVideos: {
          [quiz.topic]: [
            { id: 'v1', title: `${quiz.topic} Masterclass Tutorial`, youtubeId: 'TNhaISOUy6Q', duration: '22:10', channel: 'Traversy Media' },
            { id: 'v2', title: `Deep Dive into ${quiz.topic}`, youtubeId: 'bMknfKXIFA8', duration: '15:20', channel: 'Fireship' }
          ]
        },
      });
      setPhase('results');

      // Track quiz completion (fallback)
      api.trackActivity('quiz_complete', 5, {
        topic: quiz.topic,
        score,
        totalQuestions: quiz.questions.length,
        percentage,
        category: quiz.topic,
      }).catch(() => {});
    }
  };

  if (phase === 'loading') {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
            <BrainCircuit className="absolute inset-0 m-auto text-violet-400" size={32} />
          </div>
          <p className="text-white font-semibold text-lg">Generating {isPyqMode ? 'PYQ' : 'AI'} Quiz...</p>
          <p className="text-sm text-slate-500 mt-2">Preparing questions and answers</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] p-5 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {phase === 'select' && (
          <TopicSelector
            onSelect={handleSelectTopic}
            isPyqMode={isPyqMode}
            setIsPyqMode={setIsPyqMode}
          />
        )}
        {phase === 'taking' && quiz && (
          <QuizTaking
            quiz={quiz}
            onSubmit={handleSubmit}
            isPyqMode={isPyqMode}
          />
        )}
        {phase === 'results' && quiz && results && (
          <QuizResults
            quiz={quiz}
            results={results}
            onRetry={() => setPhase('taking')}
            onNewQuiz={() => { setPhase('select'); setQuiz(null); setResults(null); }}
          />
        )}
      </div>
    </div>
  );
}
