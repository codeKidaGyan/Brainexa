import { useState, useEffect } from 'react';
import { Search, Star, Clock, BookOpen, ChevronRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card } from '../components/UI';
import { api } from '../lib/api';

export default function CourseCatalog() {
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('All');
  const [coursesByBranch, setCoursesByBranch] = useState({});
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCourses, setTotalCourses] = useState(0);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (selectedBranch !== 'All') queryParams.append('branch', selectedBranch);
        if (search.trim()) queryParams.append('search', search.trim());

        const res = await fetch(`/api/courses?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          
          // Group courses by branch
          const grouped = {};
          let count = 0;
          
          const branchesList = data.branches || [];
          setBranches([{ key: 'All', name: 'All Branches', icon: '🏫', color: 'from-violet-500 to-fuchsia-600' }, ...branchesList]);

          if (data.courses) {
            data.courses.forEach(course => {
              if (!grouped[course.branch]) {
                grouped[course.branch] = [];
              }
              grouped[course.branch].push(course);
              count++;
            });
          }
          
          setCoursesByBranch(grouped);
          setTotalCourses(count);
        }
      } catch (err) {
        console.error("Error fetching courses", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [selectedBranch, search]);

  const getBranchMeta = (branchKey) => {
    return branches.find(b => b.key === branchKey) || { name: branchKey, icon: '📚', color: 'from-slate-500 to-slate-700' };
  };

  return (
    <div className="min-h-screen p-5 lg:p-8 animate-fade-in">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="heading text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <GraduationCap className="text-violet-400" size={36} />
              University Engineering Courses
            </h1>
            <p className="text-slate-400 text-sm">Best free YouTube lectures curated by engineering branch. Click to watch inside the app.</p>
          </div>
          <div className="text-xs text-slate-400 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl w-fit">
            Showing <strong className="text-violet-300">{totalCourses}</strong> courses
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by subject, instructor, or topic..." 
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-violet-400/50 focus:ring-1 focus:ring-violet-400/20 transition-all placeholder:text-slate-600"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Branch Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
          {branches.map(branch => {
            const isActive = selectedBranch === branch.key;
            return (
              <button 
                key={branch.key} 
                onClick={() => setSelectedBranch(branch.key)}
                className={[
                  'flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all border snap-start',
                  isActive 
                    ? 'bg-violet-500 text-white border-violet-400 shadow-lg shadow-violet-500/20' 
                    : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border-white/10'
                ].join(' ')}
              >
                <span>{branch.icon}</span>
                {branch.name || (branch.key && branch.key.replace(' Engineering', '').replace(' Subjects', ''))}
              </button>
            );
          })}
        </div>
      </div>

      {/* Catalog Grid grouped by Branch */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="text-center py-16 text-slate-500">Loading curriculum...</div>
        ) : totalCourses === 0 ? (
          <div className="text-center py-16 bg-white/[0.02] rounded-3xl border border-white/10">
            <BookOpen size={36} className="mx-auto text-slate-600 mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">No courses found</h3>
            <p className="text-sm text-slate-500 mb-4">Try selecting a different branch or clearing your search term.</p>
            <button 
              onClick={() => { setSelectedBranch('All'); setSearch(''); }}
              className="px-4 py-2 bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-xl text-xs font-semibold hover:bg-violet-500/30"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.keys(coursesByBranch).map(branchKey => {
              const branchCourses = coursesByBranch[branchKey];
              if (branchCourses.length === 0) return null;
              
              const meta = getBranchMeta(branchKey);

              return (
                <section key={branchKey} className="animate-fade-in">
                  <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center text-xl shadow-lg`}>
                      {meta.icon}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">{meta.name}</h2>
                      <p className="text-xs text-slate-500">{branchCourses.length} Core Subjects</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {branchCourses.map(course => (
                      <Link to={`/courses/${course.id}`} key={course.id}>
                        <Card hover className="h-full flex flex-col group p-0 overflow-hidden border-white/10 bg-slate-900/50">
                          {/* Thumbnail */}
                          <div className="relative h-40 overflow-hidden">
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors z-10 duration-500" />
                            <img 
                              src={course.thumbnailUrl} 
                              alt={course.title}
                              loading="lazy"
                              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute top-3 left-3 z-20">
                              <Badge color={
                                course.difficulty === 'Beginner' ? 'emerald' : 
                                course.difficulty === 'Intermediate' ? 'amber' : 'violet'
                              }>
                                {course.difficulty}
                              </Badge>
                            </div>
                            <div className="absolute bottom-3 right-3 z-20">
                              <span className="bg-black/70 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded-md font-medium border border-white/10">
                                {course.lessonsCount} lessons
                              </span>
                            </div>
                          </div>
                          
                          {/* Content */}
                          <div className="p-5 flex flex-col flex-grow">
                            <h3 className="heading text-base font-bold text-white mb-1.5 line-clamp-2 group-hover:text-violet-300 transition-colors">
                              {course.title}
                            </h3>
                            <p className="text-xs text-slate-400 mb-4 line-clamp-2">{course.description}</p>
                            
                            <div className="text-xs font-medium text-slate-500 mb-4">
                              By <span className="text-slate-300">{course.instructorName}</span>
                            </div>
                            
                            <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                                <Star size={14} className="fill-amber-400" />
                                {course.rating} <span className="text-slate-500 font-medium ml-0.5">({(course.reviews / 1000).toFixed(1)}k)</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                <Clock size={14} />
                                {course.duration}
                              </div>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
