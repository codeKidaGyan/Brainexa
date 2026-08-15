import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Bell, BookOpen, BrainCircuit, FileText,
  Home, Menu, Sparkles, X, Zap, LogOut, Search, Users,
  Settings, Check, AlertTriangle, Award, Clock, Flame
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';

const navLinks = [
  { label: 'Overview', to: '/', icon: Home },
  { label: 'Courses', to: '/courses', icon: BookOpen },
  { label: 'PDF Study', to: '/pdf-study', icon: FileText },
  { label: 'AI Quizzes', to: '/quizzes', icon: BrainCircuit },
  { label: 'Doubt Clear', to: '/doubts', icon: Sparkles },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Group Study', to: '/group-study', icon: Users },
];

function Sidebar({ open, close }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    close();
  };

  return (
    <aside
      className={[
        'fixed inset-y-0 left-0 z-30 w-72 bg-[#0b0d1b] p-5',
        'border-r border-white/10 transition-transform duration-300',
        'lg:static lg:translate-x-0 flex flex-col',
        open ? 'translate-x-0' : '-translate-x-full',
      ].join(' ')}
    >
      {/* Logo */}
      <div className="mb-8 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-3" onClick={close}>
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xl font-bold text-white shadow-lg shadow-violet-500/20">
            B
          </div>
          <span className="heading text-xl font-bold tracking-tight text-white">
            brinexa<span className="text-violet-400">.</span>
          </span>
        </NavLink>
        <button onClick={close} className="text-slate-400 hover:text-white lg:hidden transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 flex-grow">
        {navLinks.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={close}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-violet-500/15 text-white ring-1 ring-violet-400/20 shadow-lg shadow-violet-500/5'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white',
              ].join(' ')
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* AI Card */}
      <div className="mt-4 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/5 p-4">
        <Zap className="mb-2 text-violet-300" size={18} />
        <p className="text-xs font-semibold text-white">AI Learning Companion</p>
        <p className="mt-1 text-[11px] leading-4 text-slate-400">
          Ask doubts, take PYQ quizzes, and track subject hours.
        </p>
        <NavLink
          to="/doubts"
          onClick={close}
          className="mt-3 block w-full rounded-lg bg-violet-500 py-1.5 text-center text-xs font-bold text-white transition hover:bg-violet-400"
        >
          Open AI Tutor
        </NavLink>
      </div>

      {/* Bottom */}
      <div className="mt-4 space-y-1 border-t border-white/10 pt-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2 text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

// Notification icon based on type
function NotificationIcon({ type }) {
  const iconMap = {
    daily_reminder: { Icon: Clock, color: 'text-cyan-400', bg: 'bg-cyan-400/15' },
    streak_warning: { Icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/15' },
    streak_broken: { Icon: Flame, color: 'text-red-400', bg: 'bg-red-400/15' },
    achievement: { Icon: Award, color: 'text-emerald-400', bg: 'bg-emerald-400/15' },
    quiz_available: { Icon: BrainCircuit, color: 'text-violet-400', bg: 'bg-violet-400/15' },
  };

  const { Icon, color, bg } = iconMap[type] || iconMap.daily_reminder;

  return (
    <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${bg}`}>
      <Icon size={15} className={color} />
    </div>
  );
}

function Topbar({ openSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifSettings, setNotifSettings] = useState({
    dailyReminderEnabled: true,
    dailyReminderTime: '09:00',
    streakAlertsEnabled: true,
    achievementAlertsEnabled: true,
  });
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.warn('Failed to fetch notifications:', err);
    }
  }, []);

  // Fetch notification settings
  const fetchSettings = useCallback(async () => {
    try {
      const data = await api.getNotificationSettings();
      setNotifSettings(data.settings || notifSettings);
    } catch (err) {
      console.warn('Failed to fetch notification settings:', err);
    }
  }, []);

  // Load notifications on mount and every 60 seconds
  useEffect(() => {
    fetchNotifications();
    fetchSettings();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications, fetchSettings]);

  const unreadCount = notifications.filter(n => !n.read).length;
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'DS';

  const markAllRead = async () => {
    try {
      await api.markNotificationsRead('all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.warn('Failed to mark notifications:', err);
    }
  };

  const handleNotificationClick = (notif) => {
    if (notif.actionUrl) {
      navigate(notif.actionUrl);
    }
    setShowNotifications(false);
  };

  const updateSettings = async (key, value) => {
    const newSettings = { ...notifSettings, [key]: value };
    setNotifSettings(newSettings);
    try {
      await api.updateNotificationSettings(newSettings);
    } catch (err) {
      console.warn('Failed to update settings:', err);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const SEARCHABLE_ITEMS = [
    { title: 'Advanced React Patterns & Next.js 14', type: 'Course', link: '/courses/1' },
    { title: 'Fullstack Node.js Architecture', type: 'Course', link: '/courses/2' },
    { title: 'Machine Learning A-Z Python', type: 'Course', link: '/courses/3' },
    { title: 'React Hooks & State PDF Notes', type: 'PDF Document', link: '/pdf-study' },
    { title: 'React Patterns PYQ Quiz', type: 'AI Quiz', link: '/quizzes' },
    { title: 'Ask AI Tutor Doubt Clearance', type: 'AI Feature', link: '/doubts' },
  ];

  const searchResults = searchQuery.trim()
    ? SEARCHABLE_ITEMS.filter(i => i.title.toLowerCase().includes(searchQuery.toLowerCase()) || i.type.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (showNotifications && !e.target.closest('.notification-panel')) {
        setShowNotifications(false);
        setShowSettings(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  // Time ago formatter
  function timeAgo(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHrs = Math.floor(diffMin / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/10 px-5 lg:px-8 bg-[#070812] relative z-20">
      <button onClick={openSidebar} className="text-slate-300 hover:text-white lg:hidden transition-colors">
        <Menu size={22} />
      </button>

      {/* Global Search */}
      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
        <input
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setShowSearchResults(true); }}
          onFocus={() => setShowSearchResults(true)}
          placeholder="Search courses, PYQs, PDF notes..."
          className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-400/50 transition-colors"
        />

        {/* Live Search Results Dropdown */}
        {showSearchResults && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-[#0b0d1b] border border-white/10 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in">
            {searchResults.length > 0 ? (
              searchResults.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    navigate(item.link);
                    setShowSearchResults(false);
                    setSearchQuery('');
                  }}
                  className="p-2.5 hover:bg-white/5 rounded-xl cursor-pointer transition-colors flex items-center justify-between"
                >
                  <span className="text-xs font-semibold text-white">{item.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 font-medium">
                    {item.type}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-3 text-center text-xs text-slate-500">No matching results found.</div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4 relative">
        {/* Interactive Notification Bell */}
        <div className="relative notification-panel">
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowSettings(false); }}
            className="relative text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/5 transition-colors"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 text-[10px] font-bold text-white px-1 shadow-lg shadow-violet-500/30 animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 md:w-[420px] bg-[#0b0d1b] border border-white/10 rounded-2xl shadow-2xl animate-fade-in z-50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Bell size={15} className="text-violet-400" />
                  <span className="text-sm font-bold text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 font-semibold">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-[11px] text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
                    >
                      <Check size={12} />
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                    title="Notification Settings"
                  >
                    <Settings size={14} />
                  </button>
                </div>
              </div>

              {/* Settings Panel */}
              {showSettings && (
                <div className="p-4 border-b border-white/10 bg-white/[0.02] animate-fade-in">
                  <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
                    <Settings size={13} className="text-slate-400" />
                    Notification Preferences
                  </h4>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-cyan-400" />
                        <span className="text-xs text-slate-300">Daily study reminders</span>
                      </div>
                      <button
                        onClick={() => updateSettings('dailyReminderEnabled', !notifSettings.dailyReminderEnabled)}
                        className={`relative w-9 h-5 rounded-full transition-colors ${
                          notifSettings.dailyReminderEnabled ? 'bg-violet-500' : 'bg-white/10'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            notifSettings.dailyReminderEnabled ? 'translate-x-4' : ''
                          }`}
                        />
                      </button>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <Flame size={14} className="text-amber-400" />
                        <span className="text-xs text-slate-300">Streak break alerts</span>
                      </div>
                      <button
                        onClick={() => updateSettings('streakAlertsEnabled', !notifSettings.streakAlertsEnabled)}
                        className={`relative w-9 h-5 rounded-full transition-colors ${
                          notifSettings.streakAlertsEnabled ? 'bg-violet-500' : 'bg-white/10'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            notifSettings.streakAlertsEnabled ? 'translate-x-4' : ''
                          }`}
                        />
                      </button>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <Award size={14} className="text-emerald-400" />
                        <span className="text-xs text-slate-300">Achievement notifications</span>
                      </div>
                      <button
                        onClick={() => updateSettings('achievementAlertsEnabled', !notifSettings.achievementAlertsEnabled)}
                        className={`relative w-9 h-5 rounded-full transition-colors ${
                          notifSettings.achievementAlertsEnabled ? 'bg-violet-500' : 'bg-white/10'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            notifSettings.achievementAlertsEnabled ? 'translate-x-4' : ''
                          }`}
                        />
                      </button>
                    </label>
                  </div>
                </div>
              )}

              {/* Notification List */}
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {notifications.length > 0 ? (
                  <div className="p-2 space-y-1">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                          n.read
                            ? 'bg-white/[0.02] border-white/5 hover:bg-white/5'
                            : 'bg-violet-500/[0.08] border-violet-500/20 hover:bg-violet-500/15'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <NotificationIcon type={n.type} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-0.5">
                              <p className={`text-xs font-bold truncate ${n.read ? 'text-slate-300' : 'text-white'}`}>
                                {n.title}
                              </p>
                              {!n.read && <span className="w-2 h-2 shrink-0 rounded-full bg-cyan-400 animate-pulse" />}
                            </div>
                            <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">{n.description}</p>
                            <p className="text-[10px] text-slate-600 mt-1">{timeAgo(n.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Bell size={28} className="mx-auto text-slate-700 mb-2" />
                    <p className="text-xs text-slate-500">No notifications yet</p>
                    <p className="text-[10px] text-slate-600 mt-1">Start studying to receive reminders and achievements!</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="p-3 border-t border-white/10 text-center">
                  <button
                    onClick={() => { navigate('/analytics'); setShowNotifications(false); }}
                    className="text-[11px] text-violet-400 hover:text-violet-300 font-medium transition-colors"
                  >
                    View Activity Analytics →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative border-l border-white/10 pl-4">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-1 rounded-xl hover:bg-white/5 transition-all text-left group cursor-pointer"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || 'User'}
                className="w-9 h-9 rounded-full object-cover border border-violet-400/40 shadow-md"
              />
            ) : (
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-600 text-xs font-bold text-white shadow-md">
                {initials}
              </div>
            )}
            <div className="hidden sm:block">
              <p className="text-xs md:text-sm font-semibold text-white group-hover:text-violet-300 transition-colors line-clamp-1">
                {user?.name || 'Demo Student'}
              </p>
              <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                {user?.provider === 'google' ? 'Google Verified' : 'Online Learner'}
              </p>
            </div>
          </button>

          {/* User Account Dropdown Modal */}
          {showUserMenu && (
            <div className="absolute right-0 top-14 w-64 rounded-2xl border border-white/10 bg-[#0c0f22]/95 backdrop-blur-2xl p-3 shadow-2xl shadow-black/80 z-50 animate-fade-in">
              <div className="p-3 border-b border-white/10 mb-2">
                <p className="text-xs font-bold text-white">{user?.name || 'Student Account'}</p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{user?.email || 'demo@brinexa.edu'}</p>
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-[10px] font-semibold text-violet-300">
                  ✦ Better Auth Verified
                </div>
              </div>

              <div className="space-y-1">
                <button
                  onClick={() => { navigate('/analytics'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/5 hover:text-white transition-colors text-left"
                >
                  <BarChart3 size={14} className="text-cyan-400" />
                  <span>My Learning Analytics</span>
                </button>
                <button
                  onClick={() => { navigate('/login'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/5 hover:text-white transition-colors text-left"
                >
                  <Users size={14} className="text-violet-400" />
                  <span>Switch / Add Account</span>
                </button>
                <button
                  onClick={() => { logout(); navigate('/login'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070812] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar open={sidebarOpen} close={() => setSidebarOpen(false)} />

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="min-w-0 flex-1 flex flex-col">
          <Topbar openSidebar={() => setSidebarOpen(true)} />
          <div className="flex-1">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
