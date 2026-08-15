import { useState } from 'react';
import { Users, MessageSquare, Plus, FileText, Send, Share2, UserCheck } from 'lucide-react';
import { Card, Button } from '../components/UI';

export default function GroupStudy() {
  const [activeRoom, setActiveRoom] = useState({
    id: 1,
    name: 'React & AI Engineers Room',
    topic: 'Advanced React Patterns & PyTorch',
    members: [
      { id: 1, name: 'Demo Student', avatar: 'DS', role: 'Host', status: 'Studying' },
      { id: 2, name: 'Alex Rivera', avatar: 'AR', role: 'Member', status: 'Taking PYQ Quiz' },
      { id: 3, name: 'Sarah Jenkins', avatar: 'SJ', role: 'Instructor', status: 'Online' },
      { id: 4, name: 'Elena Vance', avatar: 'EV', role: 'Member', status: 'Reading PDF' },
    ],
  });

  const [groupNotes, setGroupNotes] = useState([
    { id: 101, author: 'Alex Rivera', text: 'RSC vs Client Components: Server components cannot use useState or event handlers!', time: '10:15 AM' },
    { id: 102, author: 'Sarah Jenkins', text: 'Remember that Suspense boundaries wrap dynamic components to stream HTML progressively.', time: '10:30 AM' }
  ]);

  const [newNote, setNewNote] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { author: 'Alex Rivera', text: 'Hey team, let\'s complete the React Patterns PYQ quiz together today!', time: '10:14 AM' },
    { author: 'Demo Student', text: 'Sounds great! I\'m reviewing page 2 of the PDF notes right now.', time: '10:16 AM' }
  ]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomTopic, setNewRoomTopic] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const handleInvite = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setToastMsg('Study room invite link copied to clipboard! 📋');
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleCreateRoom = () => {
    if (!newRoomName.trim()) return;
    setActiveRoom({
      id: Date.now(),
      name: newRoomName.trim(),
      topic: newRoomTopic.trim() || 'General Collaborative Discussion',
      members: [
        { id: 1, name: 'Demo Student (You)', avatar: 'DS', role: 'Host', status: 'Active' },
        { id: 2, name: 'AI Tutor Bot', avatar: 'AI', role: 'Assistant', status: 'Online' },
      ],
    });
    setNewRoomName('');
    setNewRoomTopic('');
    setShowCreateModal(false);
    setToastMsg(`Successfully created study room "${newRoomName}"! 🎉`);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleAddGroupNote = () => {
    if (!newNote.trim()) return;
    setGroupNotes([...groupNotes, { id: Date.now(), author: 'Demo Student', text: newNote.trim(), time: 'Just now' }]);
    setNewNote('');
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    setChatMessages([...chatMessages, { author: 'Demo Student', text: chatInput.trim(), time: 'Just now' }]);
    setChatInput('');
  };

  return (
    <div className="min-h-[calc(100vh-64px)] p-5 lg:p-8 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-full px-4 py-1.5 text-xs font-semibold mb-3">
              <Users size={14} />
              Collaborative Study System
            </div>
            <h1 className="heading text-3xl md:text-4xl font-bold text-white mb-1">
              Group Study Room
            </h1>
            <p className="text-slate-400 text-sm">Study together, share collaborative notes, and clear doubts with peers.</p>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleInvite} variant="secondary" className="text-xs">
              <Share2 size={15} /> Invite Classmates
            </Button>
            <Button onClick={() => setShowCreateModal(true)} className="text-xs">
              <Plus size={15} /> Create Study Room
            </Button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="mb-6 p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs font-semibold text-emerald-300 flex items-center gap-2 animate-fade-in">
            <UserCheck size={16} className="text-emerald-400" />
            {toastMsg}
          </div>
        )}

        {/* Create Room Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0b0d1b] border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in">
              <h3 className="text-lg font-bold text-white mb-2">Create New Study Room</h3>
              <p className="text-xs text-slate-400 mb-4">Set up a new collaborative room for peer learning and note sharing.</p>
              
              <div className="space-y-3 mb-6">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Room Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Next.js & PyTorch Study Group"
                    value={newRoomName}
                    onChange={e => setNewRoomName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none focus:border-violet-400/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Topic</label>
                  <input
                    type="text"
                    placeholder="e.g. Advanced Routing & Neural Nets"
                    value={newRoomTopic}
                    onChange={e => setNewRoomTopic(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none focus:border-violet-400/50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)} className="text-xs">Cancel</Button>
                <Button onClick={handleCreateRoom} className="text-xs">Create Room</Button>
              </div>
            </div>
          </div>
        )}

        {/* Room Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Members Sidebar */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="heading text-base font-bold text-white flex items-center gap-2">
                <UserCheck size={16} className="text-emerald-400" />
                Active Room Members ({activeRoom.members.length})
              </h3>
            </div>

            <div className="space-y-3">
              {activeRoom.members.map(member => (
                <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold flex items-center justify-center text-white">
                      {member.avatar}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{member.name}</p>
                      <p className="text-[10px] text-slate-500">{member.status}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Collaborative Notes Area */}
          <Card className="p-6 lg:col-span-2 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="heading text-base font-bold text-white flex items-center gap-2">
                  <FileText size={16} className="text-violet-400" />
                  Collaborative Group Notes
                </h3>
                <p className="text-xs text-slate-500">Real-time shared study notes for {activeRoom.name}</p>
              </div>
            </div>

            {/* Note Input */}
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="Add a shared note for the room..."
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddGroupNote()}
                className="flex-grow bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white outline-none focus:border-violet-400/50"
              />
              <Button onClick={handleAddGroupNote} className="text-xs">
                Post Note <Plus size={14} />
              </Button>
            </div>

            {/* Notes List */}
            <div className="space-y-3 flex-grow overflow-y-auto max-h-[300px] scrollbar-thin">
              {groupNotes.map(n => (
                <div key={n.id} className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-violet-300">{n.author}</span>
                    <span className="text-[10px] text-slate-500">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Room Chat Section */}
        <Card className="p-6 mt-6">
          <h3 className="heading text-base font-bold text-white mb-4 flex items-center gap-2">
            <MessageSquare size={16} className="text-cyan-400" />
            Live Group Study Chat
          </h3>

          <div className="space-y-3 mb-4 max-h-[200px] overflow-y-auto scrollbar-thin">
            {chatMessages.map((msg, i) => (
              <div key={i} className="flex gap-3 text-xs">
                <strong className="text-violet-300 font-semibold">{msg.author}:</strong>
                <span className="text-slate-300">{msg.text}</span>
                <span className="text-slate-600 ml-auto text-[10px]">{msg.time}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Send message to group..."
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendChat()}
              className="flex-grow bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-xs text-white outline-none focus:border-violet-400/50"
            />
            <Button onClick={handleSendChat} className="text-xs">
              Send <Send size={14} />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
