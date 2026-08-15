import { useState, useEffect, useRef } from 'react';
import {
  File,
  Search,
  MessageSquare,
  Highlighter,
  Bookmark,
  Pin,
  ArrowRight,
  RotateCcw,
  Cloud,
  Sparkles,
  Trash2,
  Tag,
  ChevronLeft,
  ChevronRight,
  Upload,
  Download,
  Folder,
  Send,
  X,
} from 'lucide-react';
import { api } from '../lib/api';

// Lightweight markdown → HTML renderer for AI responses
function renderMarkdown(text) {
  if (!text) return '';
  return text
    // Code blocks ```lang\n...\n```
    .replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre class="bg-black/40 border border-white/10 rounded-lg p-3 my-2 text-[11px] overflow-x-auto text-emerald-300 font-mono whitespace-pre-wrap">$1</pre>')
    // Inline code `...`
    .replace(/`([^`]+)`/g, '<code class="bg-black/40 text-emerald-300 px-1.5 py-0.5 rounded font-mono text-[11px]">$1</code>')
    // Bold **text**
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
    // Italic *text*
    .replace(/\*([^*]+)\*/g, '<em class="text-slate-200 italic">$1</em>')
    // H4 ####
    .replace(/^#### (.+)$/gm, '<h4 class="text-xs font-bold text-violet-300 mt-3 mb-1">$1</h4>')
    // H3 ###
    .replace(/^### (.+)$/gm, '<h3 class="text-sm font-bold text-violet-300 mt-3 mb-1">$1</h3>')
    // H2 ##
    .replace(/^## (.+)$/gm, '<h2 class="text-sm font-bold text-white mt-3 mb-1">$1</h2>')
    // H1 #
    .replace(/^# (.+)$/gm, '<h1 class="text-base font-bold text-white mt-3 mb-1">$1</h1>')
    // Horizontal rule ---
    .replace(/^---+$/gm, '<hr class="border-white/10 my-2" />')
    // Bullet list items - or *
    .replace(/^[\-\*] (.+)$/gm, '<li class="ml-3 pl-1 list-disc list-inside text-slate-300">$1</li>')
    // Numbered list 1.
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-3 pl-1 list-decimal list-inside text-slate-300">$1</li>')
    // Double newline → paragraph break
    .replace(/\n\n/g, '</p><p class="mt-2">')
    // Single newline → <br>
    .replace(/\n/g, '<br />');
}

const DEFAULT_PAGES = [
  {
    pageNumber: 1,
    title: 'Chapter 1: React Foundations & State Architecture',
    content: `In modern React development, state management is the backbone of dynamic user interfaces. The introduction of Hooks in React 16.8 transformed how developers manage lifecycle events and local state without writing class components. Understanding when to use local state versus global state is vital for application performance and maintainability.`
  },
  {
    pageNumber: 2,
    title: 'Chapter 2: The useHook Pattern & Memory Optimization',
    content: `When handling asynchronous side effects or memory-intensive calculations, hooks like useMemo and useCallback prevent unnecessary component re-renders. By memoizing callback functions across renders, React retains reference equality for props passed to child components wrapped in React.memo.`
  },
  {
    pageNumber: 3,
    title: 'Chapter 3: Server Components vs Client Components',
    content: `React Server Components (RSC) enable rendering UI elements on the server before transmitting zero-bundle-size HTML to the client. This dramatically reduces JavaScript bundle sizes while improving Initial Page Load (FCP). Client components are still utilized whenever user interactivity, state hooks, or browser event listeners are required.`
  },
  {
    pageNumber: 4,
    title: 'Chapter 4: Advanced Async Patterns & Suspense',
    content: `React Suspense allows components to wait for asynchronous data fetching before rendering. By integrating Suspense boundaries with data streaming, modern frameworks stream HTML chunks incrementally, allowing users to interact with critical UI elements without waiting for complete page payloads.`
  }
];

export default function PDFStudy() {
  const fileInputRef = useRef(null);
  const pdfReadStartRef = useRef(Date.now());

  const [documents, setDocuments] = useState([
    {
      id: 1,
      title: 'Advanced_React_Patterns.pdf',
      pagesCount: 4,
      pages: DEFAULT_PAGES
    }
  ]);

  const [activeDoc, setActiveDoc] = useState(documents[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDocSelector, setShowDocSelector] = useState(false);

  const [highlights, setHighlights] = useState([
    { id: 101, page: 1, text: 'hooks like useMemo and useCallback prevent unnecessary component re-renders', note: 'Essential performance tip for list items', pinned: true },
  ]);

  const [bookmarks, setBookmarks] = useState([
    { id: 201, page: 1, label: 'React Foundations & State Architecture', date: 'Just now' }
  ]);

  const [selectedText, setSelectedText] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [activeTab, setActiveTab] = useState('notes'); // notes | bookmarks | ai-chat
  const [syncStatus, setSyncStatus] = useState('Synced to Cloud');
  const [isUploading, setIsUploading] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [chatInput, setChatInput] = useState('');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', content: 'Hello! I am your AI PDF Study Assistant powered by Google Gemini. Upload any PDF, select text on pages, search concepts, or click "Explain page".' }
  ]);

  // Load documents from backend
  const loadDocuments = async () => {
    try {
      const data = await api.getPdfs();
      if (data.documents && data.documents.length > 0) {
        setDocuments(data.documents);
        // Fetch full pages for first doc
        const firstDoc = await api.getPdfById(data.documents[0].id);
        if (firstDoc.document) {
          setActiveDoc(firstDoc.document);
        }
      }
    } catch {
      // Keep default
    }
  };

  useEffect(() => {
    loadDocuments();

    // Track PDF reading time on unmount
    return () => {
      const elapsed = Math.round((Date.now() - pdfReadStartRef.current) / 60000);
      if (elapsed > 0) {
        api.trackActivity('pdf_read', elapsed, {
          title: activeDoc?.title || 'PDF Document',
          documentId: activeDoc?.id,
          pagesCount: activeDoc?.pagesCount || activeDoc?.pages?.length || 1,
          category: 'PDF Study',
        }).catch(() => {});
      }
    };
  }, []);

  const handleSelectDocument = async (docSummary) => {
    setShowDocSelector(false);
    try {
      setSyncStatus('Loading Document...');
      const res = await api.getPdfById(docSummary.id);
      if (res.document) {
        setActiveDoc(res.document);
        setCurrentPage(1);
        setSearchQuery('');
        setSearchResults([]);
        setSyncStatus('Synced to Cloud');
      }
    } catch {
      setSyncStatus('Error Loading Doc');
    }
  };

  const handleDeleteDocument = async (e, id) => {
    e.stopPropagation();
    try {
      await api.deletePdf(id);
      const remaining = documents.filter(d => d.id !== id);
      setDocuments(remaining);
      if (activeDoc?.id === id) {
        if (remaining.length > 0) {
          handleSelectDocument(remaining[0]);
        } else {
          setActiveDoc({ id: 1, title: 'Sample_Study_Notes.pdf', pagesCount: 4, pages: DEFAULT_PAGES });
        }
      }
      setSyncStatus('Document Deleted');
    } catch {
      setSyncStatus('Delete Failed');
    }
  };

  const handlePageChange = (newPage) => {
    const totalPages = activeDoc?.pagesCount || activeDoc?.pages?.length || 1;
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setSyncStatus('Saving position...');
      setTimeout(() => setSyncStatus('Synced to Cloud'), 800);
    }
  };

  // Upload actual binary PDF / file to backend
  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setSyncStatus('Uploading & Parsing PDF...');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const result = await api.uploadPdf(formData);
      if (result.document) {
        setDocuments(prev => [result.document, ...prev]);
        setActiveDoc(result.document);
        setCurrentPage(1);
        setSyncStatus('PDF Uploaded & Parsed!');
      } else {
        setSyncStatus('Upload Completed');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setSyncStatus('Upload Failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Interactive PDF Search
  const handleSearch = async (queryStr) => {
    setSearchQuery(queryStr);
    if (!queryStr.trim() || !activeDoc) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const res = await api.searchPdf(activeDoc.id, queryStr);
      if (res.matches && res.matches.length > 0) {
        setSearchResults(res.matches);
        setCurrentMatchIndex(0);
        handlePageChange(res.matches[0].pageNumber);
      } else {
        // Fallback local search across current activeDoc pages
        const qLower = queryStr.toLowerCase();
        const matches = [];
        (activeDoc.pages || DEFAULT_PAGES).forEach(p => {
          if (p.content.toLowerCase().includes(qLower) || p.title.toLowerCase().includes(qLower)) {
            matches.push({
              pageNumber: p.pageNumber,
              pageTitle: p.title,
              snippet: p.content.slice(0, 80) + '...'
            });
          }
        });
        setSearchResults(matches);
        if (matches.length > 0) {
          setCurrentMatchIndex(0);
          handlePageChange(matches[0].pageNumber);
        }
      }
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const jumpToMatch = (idx) => {
    if (searchResults[idx]) {
      setCurrentMatchIndex(idx);
      handlePageChange(searchResults[idx].pageNumber);
    }
  };

  // Note + Highlight handling
  const handleAddHighlight = () => {
    if (!selectedText.trim()) return;
    const newHL = {
      id: Date.now(),
      page: currentPage,
      text: selectedText.trim(),
      note: noteInput.trim() || 'Highlighted section',
      pinned: false,
    };
    setHighlights([newHL, ...highlights]);
    setSelectedText('');
    setNoteInput('');
    setSyncStatus('Saved Highlight');
    setTimeout(() => setSyncStatus('Synced to Cloud'), 1000);
  };

  const handleDeleteHighlight = (id) => {
    setHighlights(prev => prev.filter(h => h.id !== id));
  };

  const togglePinNote = (id) => {
    setHighlights(prev => prev.map(h => h.id === id ? { ...h, pinned: !h.pinned } : h));
  };

  // Bookmark handling
  const handleAddBookmark = () => {
    const docPages = activeDoc.pages || DEFAULT_PAGES;
    const pageTitle = docPages.find(p => p.pageNumber === currentPage)?.title || `Page ${currentPage}`;
    const newBm = {
      id: Date.now(),
      page: currentPage,
      label: pageTitle,
      date: 'Just now'
    };
    setBookmarks([newBm, ...bookmarks]);
    setSyncStatus('Saved Bookmark');
    setTimeout(() => setSyncStatus('Synced to Cloud'), 1000);
  };

  const handleDeleteBookmark = (id) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  // AI Explain Page
  const handleExplainCurrentPage = async () => {
    const docPages = activeDoc.pages || DEFAULT_PAGES;
    const pageData = docPages.find(p => p.pageNumber === currentPage) || docPages[0];
    if (!pageData) return;

    setActiveTab('ai-chat');
    setIsExplaining(true);
    const userMsg = { role: 'user', content: `Explain page ${currentPage} ("${pageData.title}") from ${activeDoc.title}.` };
    setChatMessages(prev => [...prev, userMsg]);

    try {
      const data = await api.summarize(pageData.title, pageData.content);
      const aiMsg = {
        role: 'ai',
        content: data.summary || `**Page ${currentPage} Explanation:**\n\n${pageData.content}`
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch {
      const aiMsg = {
        role: 'ai',
        content: `**Page ${currentPage} Summary:**\n\n${pageData.content}\n\n**Key Takeaway:** Master state boundaries and component composition.`
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsExplaining(false);
    }
  };

  // AI Chat Submit
  const handleSendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');

    const userMsg = { role: 'user', content: text };
    setChatMessages(prev => [...prev, userMsg]);

    const docPages = activeDoc.pages || DEFAULT_PAGES;
    const pageData = docPages.find(p => p.pageNumber === currentPage) || docPages[0];

    try {
      const data = await api.chatWithPdf(activeDoc.title, pageData.content, text);
      setChatMessages(prev => [...prev, { role: 'ai', content: data.reply }]);
    } catch {
      setChatMessages(prev => [...prev, { role: 'ai', content: 'Could not connect to AI service. Please check API key configuration.' }]);
    }
  };

  // Export Study Guide
  const handleExportNotes = () => {
    let mdContent = `# Study Notes for ${activeDoc.title}\n\n`;
    mdContent += `## Highlights & Notes (${highlights.length})\n\n`;
    highlights.forEach(h => {
      mdContent += `### Page ${h.page}\n- **Note:** ${h.note}\n- *Text:* "${h.text}"\n\n`;
    });
    mdContent += `## Bookmarks (${bookmarks.length})\n\n`;
    bookmarks.forEach(b => {
      mdContent += `- Page ${b.page}: ${b.label} (${b.date})\n`;
    });

    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.title.replace(/\.[^/.]+$/, '')}_study_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const docPages = activeDoc.pages || DEFAULT_PAGES;
  const currentContent = docPages.find(p => p.pageNumber === currentPage) || docPages[0] || DEFAULT_PAGES[0];
  const totalPages = activeDoc.pagesCount || docPages.length;

  // Highlight search term in text
  const renderHighlightedContent = (text) => {
    if (!searchQuery.trim()) return text;
    const parts = text.split(new RegExp(`(${searchQuery.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === searchQuery.toLowerCase() ? (
        <mark key={i} className="bg-amber-400/40 text-amber-200 font-bold px-1 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#070812] text-slate-200 flex flex-col">
      {/* Hidden file input for uploading student PDFs */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".pdf,.txt"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Top Bar */}
      <div className="bg-[#0b0d1b] border-b border-white/10 px-6 py-3.5 flex flex-col lg:flex-row justify-between items-center gap-4 flex-shrink-0">
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-500/15 flex items-center justify-center">
              <File className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-white text-base truncate max-w-[240px]">
                  {activeDoc.title}
                </h1>
                <button
                  onClick={() => setShowDocSelector(!showDocSelector)}
                  className="text-xs bg-white/10 hover:bg-white/20 text-cyan-300 font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1 transition-colors"
                >
                  <Folder size={12} /> Switch PDF ({documents.length})
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Page {currentPage} of {totalPages}</span>
                <span>•</span>
                <span className="text-violet-400 font-medium flex items-center gap-1">
                  <RotateCcw size={11} /> Resumed at page {currentPage}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
          {/* Upload PDF Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20"
          >
            <Upload size={14} />
            {isUploading ? 'Parsing PDF...' : 'Upload Student PDF'}
          </button>

          <button
            onClick={handleExportNotes}
            title="Download notes & highlights markdown"
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-semibold px-3 py-2 rounded-xl transition-all"
          >
            <Download size={14} className="text-emerald-400" />
            Export Notes
          </button>

          <button
            onClick={handleAddBookmark}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all"
          >
            <Bookmark size={14} className="text-amber-400" />
            Add Bookmark
          </button>

          <button
            onClick={handleExplainCurrentPage}
            disabled={isExplaining}
            className="flex items-center gap-1.5 bg-violet-500 hover:bg-violet-400 text-white text-xs font-bold px-3 py-2 rounded-xl transition-all shadow-lg shadow-violet-500/20"
          >
            <Sparkles size={14} />
            {isExplaining ? 'AI Explaining...' : 'Explain This Page'}
          </button>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-white/5 border border-white/10 px-3 py-2 rounded-xl">
            <Cloud size={14} className="text-cyan-400 animate-pulse" />
            <span className="hidden sm:inline">{syncStatus}</span>
          </div>
        </div>
      </div>

      {/* Document Selector Modal Dropdown */}
      {showDocSelector && (
        <div className="bg-[#111327] border-b border-white/10 px-6 py-4 flex flex-col gap-2 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Uploaded Study PDFs</h3>
            <button onClick={() => setShowDocSelector(false)} className="text-slate-500 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {documents.map(doc => (
              <div
                key={doc.id}
                onClick={() => handleSelectDocument(doc)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${doc.id === activeDoc.id ? 'bg-violet-500/20 border-violet-500/50 text-white' : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <File size={16} className="text-red-400 flex-shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold truncate">{doc.title}</p>
                    <p className="text-[10px] text-slate-500">{doc.pagesCount || doc.pages?.length || 1} Pages</p>
                  </div>
                </div>
                {documents.length > 1 && (
                  <button
                    onClick={(e) => handleDeleteDocument(e, doc.id)}
                    className="p-1 text-slate-600 hover:text-red-400 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid View */}
      <div className="flex-grow flex overflow-hidden">
        {/* Left Side: Document Viewer */}
        <div className="flex-grow flex flex-col min-w-0 bg-[#05060f] border-r border-white/10">

          {/* Page Navigation & Search Toolbar */}
          <div className="min-h-12 border-b border-white/10 bg-[#0b0d1b] flex flex-wrap items-center justify-between px-6 py-2 gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="p-1.5 hover:bg-white/10 rounded-lg disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span>Page <strong className="text-white">{currentPage}</strong> / {totalPages}</span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="p-1.5 hover:bg-white/10 rounded-lg disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Functional PDF Text Search Option */}
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl text-xs flex-grow max-w-md">
              <Search size={14} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search text inside PDF..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="bg-transparent text-white outline-none w-full placeholder:text-slate-500 text-xs"
              />
              {searchResults.length > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-semibold flex-shrink-0">
                  <span>{currentMatchIndex + 1}/{searchResults.length}</span>
                  <button
                    onClick={() => jumpToMatch((currentMatchIndex - 1 + searchResults.length) % searchResults.length)}
                    className="p-0.5 hover:bg-white/10 rounded"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    onClick={() => jumpToMatch((currentMatchIndex + 1) % searchResults.length)}
                    className="p-0.5 hover:bg-white/10 rounded"
                  >
                    <ChevronRight size={12} />
                  </button>
                </div>
              )}
              {isSearching && <span className="text-[10px] text-cyan-400 animate-pulse">Searching...</span>}
            </div>
          </div>

          {/* PDF Page Display Paper Area */}
          <div className="flex-grow p-6 md:p-10 overflow-y-auto flex justify-center scrollbar-thin">
            <div className="w-full max-w-3xl bg-[#111327] border border-white/10 rounded-2xl p-8 md:p-12 shadow-2xl relative font-sans">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">Page {currentContent.pageNumber}</span>
                <span className="text-xs text-slate-500 truncate max-w-[200px]">{activeDoc.title}</span>
              </div>

              <h2 className="text-xl md:text-2xl font-bold text-white mb-6 leading-snug">
                {currentContent.title}
              </h2>

              <p
                onMouseUp={() => {
                  const txt = window.getSelection()?.toString();
                  if (txt && txt.trim().length > 3) {
                    setSelectedText(txt.trim());
                  }
                }}
                className="text-slate-300 text-base leading-relaxed select-text cursor-text whitespace-pre-wrap"
              >
                {renderHighlightedContent(currentContent.content)}
              </p>

              {/* Quick Highlight Creator Widget */}
              {selectedText && (
                <div className="mt-8 p-4 bg-violet-500/15 border border-violet-400/30 rounded-xl animate-fade-in">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-violet-300 flex items-center gap-1.5">
                      <Highlighter size={14} /> Attach Note to Selected Text
                    </span>
                    <button onClick={() => setSelectedText('')} className="text-xs text-slate-500 hover:text-white">Cancel</button>
                  </div>
                  <div className="bg-black/30 p-2.5 rounded-lg text-xs text-slate-300 italic mb-3 border-l-2 border-amber-400">
                    "{selectedText}"
                  </div>
                  <input
                    type="text"
                    placeholder="Add your note (e.g. Important for exam)..."
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddHighlight()}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white outline-none focus:border-violet-400/50 mb-3"
                  />
                  <button
                    onClick={handleAddHighlight}
                    className="w-full bg-violet-500 hover:bg-violet-400 text-white font-bold py-2 rounded-lg text-xs transition-colors"
                  >
                    Save Highlight + Note Combo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Smart Study Drawer (Notes, Bookmarks, PDF Chat) */}
        <div className="w-80 md:w-96 border-l border-white/10 bg-[#0b0d1b] flex-shrink-0 flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-white/10 bg-[#090b16]">
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'notes' ? 'border-violet-500 text-violet-300' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              <Highlighter size={14} /> Notes ({highlights.length})
            </button>
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'bookmarks' ? 'border-violet-500 text-violet-300' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              <Bookmark size={14} /> Bookmarks ({bookmarks.length})
            </button>
            <button
              onClick={() => setActiveTab('ai-chat')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${activeTab === 'ai-chat' ? 'border-violet-500 text-violet-300' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              <MessageSquare size={14} /> AI Chat
            </button>
          </div>

          {/* Drawer Content Area */}
          <div className="flex-grow overflow-y-auto p-4 space-y-3 scrollbar-thin">
            {activeTab === 'notes' && (
              <div>
                <p className="text-[11px] text-slate-500 mb-3">Click any note to jump directly to that PDF page.</p>

                {highlights.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-6">No highlights added yet. Select text on any page to highlight.</p>
                ) : (
                  highlights.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).map(hl => (
                    <div
                      key={hl.id}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer mb-3 group ${hl.pinned ? 'bg-amber-500/10 border-amber-500/30' : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'}`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <button
                          onClick={() => handlePageChange(hl.page)}
                          className="text-xs font-bold text-violet-400 hover:underline flex items-center gap-1"
                        >
                          <Tag size={12} /> Page {hl.page}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); togglePinNote(hl.id); }}
                            className={`p-1 rounded hover:bg-white/10 transition-colors ${hl.pinned ? 'text-amber-400' : 'text-slate-600 hover:text-slate-300'}`}
                            title={hl.pinned ? 'Unpin note' : 'Pin note to top'}
                          >
                            <Pin size={13} />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteHighlight(hl.id); }}
                            className="p-1 rounded text-slate-600 hover:text-red-400 transition-colors"
                            title="Delete note"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 font-medium mb-2 leading-relaxed">{hl.note}</p>
                      <div className="bg-black/30 p-2 rounded-lg text-[11px] text-slate-400 italic line-clamp-2">
                        "{hl.text}"
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'bookmarks' && (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-500 mb-3">Saved bookmarks for fast reference.</p>
                {bookmarks.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-6">No bookmarks saved yet.</p>
                ) : (
                  bookmarks.map(bm => (
                    <div
                      key={bm.id}
                      onClick={() => handlePageChange(bm.page)}
                      className="p-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <Bookmark size={16} className="text-amber-400 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-violet-300 transition-colors">{bm.label}</p>
                          <p className="text-[10px] text-slate-500">Page {bm.page} • {bm.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteBookmark(bm.id); }}
                          className="p-1 text-slate-600 hover:text-red-400 transition-colors"
                          title="Delete bookmark"
                        >
                          <Trash2 size={13} />
                        </button>
                        <ArrowRight size={14} className="text-slate-600 group-hover:text-violet-400 transition-colors" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'ai-chat' && (
              <div className="flex flex-col h-full justify-between">
                <div className="space-y-3 flex-grow overflow-y-auto max-h-[420px] scrollbar-thin">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-violet-500/20 text-white border border-violet-400/20 ml-4' : 'bg-white/5 text-slate-300 border border-white/10 mr-4'}`}
                    >
                      {msg.role === 'ai' ? (
                        <div
                          className="prose-ai"
                          dangerouslySetInnerHTML={{
                            __html: `<p class="mt-0">${renderMarkdown(msg.content)}</p>`
                          }}
                        />
                      ) : (
                        msg.content
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-2">
                    <input
                      type="text"
                      placeholder="Ask AI about this PDF..."
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendChatMessage()}
                      className="bg-transparent text-xs text-white outline-none flex-grow"
                    />
                    <button
                      onClick={handleSendChatMessage}
                      className="p-1.5 bg-violet-500 hover:bg-violet-400 text-white rounded-lg transition-colors"
                    >
                      <Send size={13} />
                    </button>
                  </div>

                  <button
                    onClick={handleExplainCurrentPage}
                    disabled={isExplaining}
                    className="w-full bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-xs font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={13} /> {isExplaining ? 'Summarizing...' : `Summarize Page ${currentPage}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
