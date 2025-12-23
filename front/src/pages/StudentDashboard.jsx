import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Send, Bot, User as UserIcon, LogOut, BrainCircuit, Sparkles, AlertTriangle, BookOpen, Layers, Plus, Trash2, ArrowLeft, ArrowRight, RotateCcw, TrendingUp, Heart, ShieldCheck, Settings, Users } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const StudentDashboard = () => {
    const { user, logout, updateUser } = useAuth();
    const [messages, setMessages] = useState([]);

    if (user?.role === 'student' && user?.is_approved === false) {
        return (
            <div className="h-screen w-full bg-void flex items-center justify-center p-4">
                <div className="glass-panel p-10 rounded-3xl max-w-lg text-center space-y-6 border border-white/10 shadow-2xl">
                    <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
                        <span className="text-4xl">⏳</span>
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">Approval Pending</h1>
                        <p className="text-gray-400">Your account has been created successfully. Access will be granted once your instructor approves your request.</p>
                    </div>
                    <div className="pt-4 border-t border-white/5">
                        <button onClick={logout} className="text-red-400 hover:text-red-300 font-medium transition-colors">Log Out</button>
                    </div>
                </div>
            </div>
        );
    }

    // Settings State
    const [showSettings, setShowSettings] = useState(false);
    const [tempProfile, setTempProfile] = useState({ full_name: '', learning_style: 'Visual', education_level: 'High School', bio: '' });
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('coach'); // coach, chat, homework, announcements, resources, flashcards
    const messagesEndRef = useRef(null);
    const [classMessages, setClassMessages] = useState([]);
    const [homeworks, setHomeworks] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [resources, setResources] = useState([]);

    // Chat State
    const [chatMode, setChatMode] = useState('class'); // 'class' or 'private'
    const [privateMessages, setPrivateMessages] = useState([]);
    const [teacherContact, setTeacherContact] = useState(null);

    // Fetch Private Chat Data
    useEffect(() => {
        if (activeTab === 'chat' && chatMode === 'private') {
            const fetchPrivate = async () => {
                try {
                    // Get teacher contact if not set
                    if (!teacherContact) {
                        const contactsRes = await api.get('/messages/contacts');
                        if (contactsRes.data.length > 0) setTeacherContact(contactsRes.data[0]);
                    }
                    // Fetch messages
                    if (teacherContact) {
                        const msgRes = await api.get(`/messages/${teacherContact.id}`);
                        setPrivateMessages(msgRes.data);
                    }
                } catch (e) { }
            };
            fetchPrivate();
            const interval = setInterval(fetchPrivate, 3000);
            return () => clearInterval(interval);
        }
    }, [activeTab, chatMode, teacherContact]);

    // MindSpace & ML State
    const [gradePrediction, setGradePrediction] = useState(null);
    const [psychMessages, setPsychMessages] = useState([
        { role: 'ai', content: "Hi. I'm MindSpace. I'm here to listen without judgment. How are you feeling today?" }
    ]);
    const [psychInput, setPsychInput] = useState('');

    // MindSpace Quiz State
    const [mindSpaceMode, setMindSpaceMode] = useState('chat'); // 'chat' or 'train'
    const [msQuizLoading, setMsQuizLoading] = useState(false);
    const [msQuiz, setMsQuiz] = useState(null); // { topic, difficulty, questions }
    const [msQuizAnswers, setMsQuizAnswers] = useState({});
    const [msQuizResult, setMsQuizResult] = useState(null);

    useEffect(() => {
        const fetchPrediction = async () => {
            try {
                const res = await api.get('/mindspace/prediction');
                setGradePrediction(res.data);
            } catch (err) { console.error("ML Error", err); }
        };
        fetchPrediction();
    }, []);

    const handlePsychSendMessage = async (e) => {
        e.preventDefault();
        if (!psychInput.trim()) return;
        const newMsg = { role: 'user', content: psychInput };
        setPsychMessages(prev => [...prev, newMsg]);
        setPsychInput('');
        try {
            const res = await api.post('/mindspace/chat', { message: newMsg.content });
            setPsychMessages(prev => [...prev, { role: 'ai', content: res.data.response }]);
        } catch (error) {
            setPsychMessages(prev => [...prev, { role: 'ai', content: "I'm having trouble connecting right now, but I'm basically here for you." }]);
        }
    };

    // Flashcards State
    const [decks, setDecks] = useState([]);
    const [activeDeck, setActiveDeck] = useState(null); // The deck currently viewing/studying
    const [fcMode, setFcMode] = useState('list'); // list, view, study
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [newDeckTitle, setNewDeckTitle] = useState('');
    const [newCard, setNewCard] = useState({ front: '', back: '' });

    // Quiz State
    const [activeQuiz, setActiveQuiz] = useState(null);
    const [quizAnswers, setQuizAnswers] = useState({});
    const [quizResult, setQuizResult] = useState(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => { scrollToBottom(); }, [messages, classMessages, activeTab]);

    // Fetch Class Messages, Homeworks, Extras
    useEffect(() => {
        if (activeTab === 'chat') {
            const fetchChat = async () => {
                try { const res = await api.get('/class-chat/messages'); setClassMessages(res.data); }
                catch (e) { console.error(e); }
            };
            fetchChat();
            const interval = setInterval(fetchChat, 3000); // Poll for hackathon
            return () => clearInterval(interval);
        }
        if (activeTab === 'homework') {
            api.get('/students/homeworks').then(res => setHomeworks(res.data)).catch(console.error);
        }
        if (activeTab === 'announcements') {
            api.get('/extras/announcements').then(res => setAnnouncements(res.data)).catch(console.error);
        }
        if (activeTab === 'resources') {
            api.get('/extras/resources').then(res => setResources(res.data)).catch(console.error);
        }
        if (activeTab === 'flashcards') {
            fetchDecks();
        }
    }, [activeTab]);

    const fetchDecks = async () => {
        try { const res = await api.get('/flashcards/decks'); setDecks(res.data); } catch (e) { }
    };

    const handleCreateDeck = async (e) => {
        e.preventDefault();
        try {
            await api.post('/flashcards/decks', { title: newDeckTitle, subject: 'General' });
            setNewDeckTitle('');
            fetchDecks();
        } catch (e) { alert("Error creating deck"); }
    };

    const handleAddCard = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/flashcards/decks/${activeDeck.id}/cards`, newCard);
            setNewCard({ front: '', back: '' });
            // Refresh deck
            const res = await api.get('/flashcards/decks');
            const updatedDeck = res.data.find(d => d.id === activeDeck.id);
            setDecks(res.data);
            setActiveDeck(updatedDeck);
        } catch (e) { alert("Error adding card"); }
    };

    const handleDeleteDeck = async (id) => {
        if (!window.confirm("Delete this deck?")) return;
        try { await api.delete(`/flashcards/decks/${id}`); fetchDecks(); } catch (e) { }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        if (activeTab === 'coach') {
            // ... Existing AI Logic ...
            const userMsg = { sender: 'user', content: input };
            setMessages(prev => [...prev, userMsg]);
            setLoading(true);
            setInput('');

            try {
                const res = await api.post('/coach/chat', { content: userMsg.content, student_id: user.id });
                const aiMsg = { sender: 'ai', content: res.data.content, emotion: res.data.detected_emotion, strategy: res.data.adaptation_strategy };
                setMessages(prev => [...prev, aiMsg]);
            } catch (err) {
                setMessages(prev => [...prev, { sender: 'ai', content: "Offline mode activated." }]);
            } finally { setLoading(false); }

        } else if (activeTab === 'chat') {
            // Class Chat Logic
            try {
                await api.post('/class-chat/messages', { content: input });
                setInput('');
                const res = await api.get('/class-chat/messages');
                setClassMessages(res.data);
            } catch (e) { alert("Failed to send"); }
        }
    };

    return (
        <div className="flex flex-col h-screen bg-void dark:text-white text-slate-900 overflow-hidden font-sans selection:bg-primary/30">
            <Navbar />

            <div className="flex-1 flex overflow-hidden relative">
                {/* Background */}
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-void to-void z-0" />

                {/* Sidebar / Tabs (Desktop) */}
                <div className="hidden md:flex w-20 md:w-64 glass-panel border-r border-glass-border flex-col p-4 z-10">
                    <div className="space-y-2">
                        <motion.button onClick={() => setActiveTab('coach')}
                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'coach' ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <Bot className="w-5 h-5" /> <span className="hidden md:inline font-medium">AI Coach</span>
                        </motion.button>
                        <button onClick={() => setActiveTab('chat')}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'chat' && chatMode === 'class' ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <Users className="w-5 h-5" /> <span className="hidden md:inline font-medium">Class Chat</span>
                        </button>
                        <button onClick={() => { setActiveTab('chat'); setChatMode('private'); }}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'chat' && chatMode === 'private' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <UserIcon className="w-5 h-5" /> <span className="hidden md:inline font-medium">Chat with Teacher</span>
                        </button>
                        <button onClick={() => setActiveTab('homework')}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'homework' ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <Sparkles className="w-5 h-5" /> <span className="hidden md:inline font-medium">Homeworks</span>
                        </button>
                        <button onClick={() => setActiveTab('announcements')}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'announcements' ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <AlertTriangle className="w-5 h-5" /> <span className="hidden md:inline font-medium">News</span>
                        </button>
                        <button onClick={() => setActiveTab('resources')}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'resources' ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <BrainCircuit className="w-5 h-5" /> <span className="hidden md:inline font-medium">Library</span>
                        </button>
                        <button onClick={() => setActiveTab('flashcards')}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'flashcards' ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <Layers className="w-5 h-5" /> <span className="hidden md:inline font-medium">Flashcards</span>
                        </button>
                        <button onClick={() => setActiveTab('mindspace')}
                            className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'mindspace' ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/25' : 'hover:bg-white/5 text-gray-400'}`}>
                            <Heart className="w-5 h-5" /> <span className="hidden md:inline font-medium">MindSpace</span>
                        </button>
                    </div>
                    <div className="mt-auto space-y-2">
                        <button onClick={() => { setTempProfile({ full_name: user?.full_name, learning_style: user?.learning_style, education_level: user?.education_level, bio: user?.bio || '' }); setShowSettings(true); }}
                            className="w-full p-3 rounded-xl flex items-center gap-3 hover:bg-white/5 text-gray-400 transition-all">
                            <Settings className="w-5 h-5" /> <span className="hidden md:inline font-medium">Settings</span>
                        </button>
                        <button onClick={logout} className="w-full p-3 rounded-xl flex items-center gap-3 hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all">
                            <LogOut className="w-5 h-5" /> <span className="hidden md:inline font-medium">Logout</span>
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col relative z-10 w-full max-w-5xl mx-auto">

                    {/* COACH TAB */}
                    {activeTab === 'coach' && (
                        <>
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {/* ML Success Predictor Widget */}
                                {gradePrediction && (
                                    <div className="glass-panel p-4 rounded-xl border-l-4 border-emerald-500 bg-emerald-500/5 animate-in slide-in-from-top-4 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-emerald-400 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Success Predictor</h3>
                                            <p className="text-2xl font-bold dark:text-white text-indigo-950 my-1">{gradePrediction.predicted_grade}% <span className="text-sm font-normal text-gray-400">Predicted Grade</span></p>
                                        </div>
                                        <div className="text-right max-w-xs">
                                            <p className="text-sm dark:text-gray-300 text-slate-600 italic">"{gradePrediction.tip}"</p>
                                        </div>
                                    </div>
                                )}

                                <AnimatePresence>
                                    {messages.length === 0 && (
                                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 opacity-50">
                                            <BrainCircuit className="w-16 h-16 mb-4 animate-pulse" />
                                            <p>Ready to learn, {user?.full_name}?</p>
                                        </div>
                                    )}
                                    {messages.map((msg, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: msg.sender === 'user' ? 20 : -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                                        >
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'ai' ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : 'bg-gray-700'}`}>
                                                {msg.sender === 'ai' ? <Bot className="w-5 h-5 text-white" /> : <UserIcon className="w-5 h-5 text-white" />}
                                            </div>
                                            <div className={`max-w-[85%] p-4 rounded-2xl backdrop-blur-md border border-white/10 ${msg.sender === 'ai' ? 'bg-white/5 rounded-tl-none' : 'bg-primary/20 rounded-tr-none'}`}>
                                                <div className="prose prose-invert prose-sm max-w-none">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                                                </div>
                                                {msg.strategy && <div className="mt-2 text-xs text-indigo-300 flex items-center gap-1 border-t border-white/10 pt-2"><Sparkles className="w-3 h-3" /> {msg.strategy}</div>}
                                            </div>
                                        </motion.div>
                                    ))}
                                    {loading && <div className="animate-pulse flex gap-2 p-4 text-gray-500"><Bot className="w-5 h-5" /> Thinking...</div>}
                                </AnimatePresence>
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-4 glass-panel border-t border-glass-border">
                                <form onSubmit={handleSend} className="relative">
                                    <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask IntelliCoach..." className="w-full dark:bg-black/50 bg-white border dark:border-gray-700 border-gray-200 rounded-xl py-3 pl-4 pr-12 dark:text-white text-slate-900 focus:ring-1 focus:ring-primary outline-none" />
                                    <button type="submit" className="absolute right-2 top-2 p-1.5 bg-primary rounded-lg text-white"><Send className="w-4 h-4" /></button>
                                </form>
                                <div className="mt-2 flex gap-2">
                                    <button onClick={() => window.dispatchEvent(new CustomEvent('generate-cards', { detail: 'Physics' }))} className="text-xs px-2 py-1 bg-white/10 rounded flex items-center gap-1 hover:bg-white/20"><Sparkles className="w-3 h-3" /> Cards</button>
                                    <button onClick={() => window.dispatchEvent(new CustomEvent('toggle-graph'))} className="text-xs px-2 py-1 bg-white/10 rounded flex items-center gap-1 hover:bg-white/20"><BrainCircuit className="w-3 h-3" /> Graph</button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* UNIFIED CHAT TAB */}
                    {activeTab === 'chat' && (
                        <div className="flex-1 flex flex-col h-full text-white">
                            <div className="p-4 border-b border-white/10 bg-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                                <div>
                                    <h2 className="font-bold text-lg dark:text-white text-indigo-950 flex items-center gap-2">
                                        {chatMode === 'class' ? <Users className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                                        {chatMode === 'class' ? 'Classroom Hub' : 'Instructor Direct'}
                                    </h2>
                                </div>
                                <div className="flex bg-black/40 rounded-lg p-1">
                                    <button onClick={() => setChatMode('class')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${chatMode === 'class' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>Class</button>
                                    <button onClick={() => setChatMode('private')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${chatMode === 'private' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>Instructor</button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {chatMode === 'class' ? (
                                    <>
                                        {classMessages.map((msg) => (
                                            <div key={msg.id} className={`flex gap-3 ${msg.is_me ? 'flex-row-reverse' : ''}`}>
                                                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
                                                    <span className="text-xs font-bold">{msg.sender_name[0]}</span>
                                                </div>
                                                <div className={`p-3 rounded-xl max-w-[70%] ${msg.is_me ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300'}`}>
                                                    {!msg.is_me && <div className="text-xs font-bold mb-1 text-indigo-400">{msg.sender_name}</div>}
                                                    <p className="text-sm dark:text-gray-200 text-gray-200">{msg.content}</p>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </>
                                ) : (
                                    <>
                                        {/* Private Chat Messages */}
                                        {privateMessages.map((msg) => (
                                            <div key={msg.id} className={`flex gap-3 ${msg.is_me ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.is_me ? 'bg-indigo-600' : 'bg-purple-600'}`}>
                                                    <span className="text-xs font-bold text-white">{msg.is_me ? 'Me' : (teacherContact?.name?.[0] || 'T')}</span>
                                                </div>
                                                <div className={`p-3 rounded-xl max-w-[70%] ${msg.is_me ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300 border border-white/5'}`}>
                                                    <p className="text-sm dark:text-gray-200 text-gray-200">{msg.content}</p>
                                                    <div className={`text-[10px] mt-1 opacity-50 ${msg.is_me ? 'text-indigo-200' : 'text-gray-400'}`}>
                                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        {msg.is_read && msg.is_me && <span className="ml-1">✓</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {privateMessages.length === 0 && (
                                            <div className="text-center text-gray-500 mt-10">
                                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4"><UserIcon className="w-8 h-8 opacity-50" /></div>
                                                <p>Start a private conversation with your instructor.</p>
                                            </div>
                                        )}
                                        <div ref={messagesEndRef} />
                                    </>
                                )}
                            </div>

                            <div className="p-4 glass-panel border-t border-glass-border">
                                <form onSubmit={async (e) => {
                                    e.preventDefault();
                                    if (!input.trim()) return;

                                    if (chatMode === 'class') {
                                        // Existing Class Chat Logic
                                        try {
                                            await api.post('/class-chat/messages', { content: input });
                                            setInput('');
                                            const res = await api.get('/class-chat/messages');
                                            setClassMessages(res.data);
                                        } catch (e) { alert("Failed to send"); }
                                    } else {
                                        // New Private Chat Logic
                                        if (!teacherContact) return alert("Instructor not found");
                                        try {
                                            const res = await api.post('/messages/', { receiver_id: teacherContact.id, content: input });
                                            setPrivateMessages([...privateMessages, res.data]);
                                            setInput('');
                                        } catch (e) { alert("Failed to send private message"); }
                                    }
                                }} className="relative">
                                    <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                                        placeholder={chatMode === 'class' ? "Message the class..." : "Message your instructor..."}
                                        className="w-full dark:bg-black/50 bg-white border dark:border-gray-700 border-gray-200 rounded-xl py-3 pl-4 pr-12 dark:text-white text-slate-900 focus:ring-1 focus:ring-primary outline-none transition-all" />
                                    <button type="submit" className="absolute right-2 top-2 p-1.5 bg-primary rounded-lg text-white hover:bg-primary/80 transition-colors"><Send className="w-4 h-4" /></button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* HOMEWORK TAB */}
                    {activeTab === 'homework' && (
                        <div className="flex-1 p-8 overflow-y-auto">
                            {!activeQuiz ? (
                                <>
                                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 dark:text-white text-indigo-950"><Sparkles className="text-primary" /> Assignments</h2>
                                    <div className="grid gap-4">
                                        {homeworks.length === 0 ? (
                                            <div className="text-center text-gray-500 mt-10">No homework assigned yet. Lucky you! 🎉</div>
                                        ) : (
                                            homeworks.map(hw => (
                                                <div key={hw.id} className="p-6 glass-panel rounded-xl border border-white/5 hover:border-primary/50 transition-all cursor-pointer group"
                                                    onClick={() => { setActiveQuiz(hw); setQuizAnswers({}); setQuizResult(null); }}
                                                >
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h3 className="font-bold text-lg group-hover:text-primary transition-colors dark:text-white text-slate-900">{hw.title}</h3>
                                                        <span className="bg-primary/20 text-primary text-xs px-2 py-1 rounded">{hw.subject}</span>
                                                    </div>
                                                    <p className="dark:text-gray-400 text-slate-600 text-sm mb-4">{hw.description}</p>
                                                    <button className="w-full py-2 bg-primary/10 hover:bg-primary hover:text-white rounded-lg text-sm font-medium transition-colors">Start Quiz</button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="max-w-2xl mx-auto animate-in slide-in-from-right-4">
                                    <button onClick={() => setActiveQuiz(null)} className="mb-4 text-sm text-gray-400 hover:text-white flex items-center gap-1">← Back to List</button>

                                    {!quizResult ? (
                                        <div className="glass-panel p-8 rounded-2xl">
                                            <h2 className="text-2xl font-bold mb-2">{activeQuiz.title}</h2>
                                            <p className="text-gray-400 mb-8 border-b border-white/10 pb-4">{activeQuiz.description}</p>

                                            <div className="space-y-8">
                                                {activeQuiz.content?.map((q, idx) => (
                                                    <div key={idx} className="space-y-3">
                                                        <div className="font-medium text-lg"><span className="text-primary font-bold mr-2">Q{idx + 1}.</span> {q.question}</div>
                                                        <div className="grid gap-2 pl-4">
                                                            {q.options.map((opt, oid) => (
                                                                <label key={oid} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${quizAnswers[idx] === opt ? 'bg-primary/20 border-primary text-white' : 'border-gray-700 hover:bg-white/5'}`}>
                                                                    <input type="radio" name={`q-${idx}`} className="hidden"
                                                                        onChange={() => setQuizAnswers({ ...quizAnswers, [idx]: opt })}
                                                                        checked={quizAnswers[idx] === opt}
                                                                    />
                                                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${quizAnswers[idx] === opt ? 'border-primary bg-primary' : 'border-gray-500'}`}>
                                                                        {quizAnswers[idx] === opt && <div className="w-2 h-2 rounded-full bg-white" />}
                                                                    </div>
                                                                    <span>{opt}</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <button
                                                onClick={async () => {
                                                    try {
                                                        const res = await api.post(`/students/homework/${activeQuiz.id}/submit`, { answers: quizAnswers });
                                                        setQuizResult(res.data);
                                                    } catch (e) { alert("Error submitting"); }
                                                }}
                                                className="w-full mt-8 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl font-bold text-white shadow-lg shadow-teal-500/20 hover:scale-[1.02] transition-transform"
                                            >
                                                Submit Assignment 🚀
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="glass-panel p-8 rounded-2xl text-center animate-in zoom-in-95">
                                            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-teal-400 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-teal-500/30">
                                                <span className="text-4xl font-bold text-white">{quizResult.score}%</span>
                                            </div>
                                            <h2 className="text-2xl font-bold text-white mb-2">{quizResult.score >= 50 ? 'Great Job! 🎉' : 'Keep Trying! 💪'}</h2>
                                            <p className="text-gray-300 mb-6">{quizResult.feedback}</p>
                                            <button onClick={() => { setActiveQuiz(null); setQuizResult(null); setQuizAnswers({}); }} className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg">Done</button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ANNOUNCEMENTS TAB */}
                    {activeTab === 'announcements' && (
                        <div className="flex-1 p-8 overflow-y-auto">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><AlertTriangle className="text-primary" /> Class News</h2>
                            <div className="space-y-4">
                                {announcements.map(a => (
                                    <div key={a.id} className="glass-panel p-6 rounded-xl border-l-4 border-primary animate-in slide-in-from-bottom-2">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-lg">{a.title}</h3>
                                            <span className="text-xs text-gray-500">{new Date(a.timestamp).toLocaleDateString()}</span>
                                        </div>
                                        <div className="text-gray-300 mt-2">{a.content}</div>
                                        <div className="mt-4 flex items-center gap-2 text-xs text-indigo-400 font-medium">
                                            <UserIcon className="w-3 h-3" /> Posted by {a.author_name}
                                        </div>
                                    </div>
                                ))}
                                {announcements.length === 0 && <p className="text-gray-500 italic">No announcements yet.</p>}
                            </div>
                        </div>
                    )}

                    {/* RESOURCES TAB */}
                    {activeTab === 'resources' && (
                        <div className="flex-1 p-8 overflow-y-auto">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><BookOpen className="text-primary" /> Resource Library</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {resources.map(r => (
                                    <div key={r.id} className="glass-panel p-4 rounded-xl flex items-center gap-4 hover:bg-white/5 transition-colors">
                                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl font-bold
                                            ${r.type === 'PDF' ? 'bg-red-500/20 text-red-400' : r.type === 'Video' ? 'bg-red-600/20 text-red-500' : 'bg-blue-500/20 text-blue-400'}`}>
                                            {r.type === 'PDF' ? '📄' : r.type === 'Video' ? '▶️' : '🔗'}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-bold">{r.title}</div>
                                            <div className="text-xs text-gray-400">{r.description}</div>
                                        </div>
                                        <a href={r.url} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-primary/20 text-primary rounded-lg text-sm font-medium hover:bg-primary/30">
                                            Open
                                        </a>
                                    </div>
                                ))}
                                {resources.length === 0 && <p className="text-gray-500 italic">No resources shared yet.</p>}
                            </div>
                        </div>
                    )}

                    {/* FLASHCARDS TAB */}
                    {activeTab === 'flashcards' && (
                        <div className="flex-1 p-8 overflow-y-auto">
                            {fcMode === 'list' && (
                                <div className="animate-in fade-in">
                                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Layers className="text-primary" /> My Flashcards</h2>

                                    {/* Create Deck */}
                                    <form onSubmit={handleCreateDeck} className="flex gap-4 mb-8 max-w-2xl mx-auto">
                                        <input
                                            type="text"
                                            value={newDeckTitle}
                                            onChange={(e) => setNewDeckTitle(e.target.value)}
                                            placeholder="New Deck Name (e.g., Biology Utils)"
                                            className="flex-1 dark:bg-black/50 bg-white border dark:border-gray-700 border-gray-200 rounded-xl px-6 py-4 dark:text-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary text-lg shadow-xl"
                                        />
                                        <button className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-xl">Create</button>
                                    </form>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {decks.map(deck => (
                                            <div key={deck.id} onClick={() => { setActiveDeck(deck); setFcMode('view'); }}
                                                className="glass-panel p-6 rounded-2xl hover:bg-white/5 cursor-pointer transition-all hover:scale-105 group relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Layers className="w-24 h-24" /></div>
                                                <h3 className="text-xl font-bold mb-2">{deck.title}</h3>
                                                <span className="text-sm bg-primary/20 text-primary px-2 py-1 rounded inline-block mb-4">{deck.subject}</span>
                                                <div className="text-gray-400 text-sm">{deck.cards.length} Cards</div>
                                                <button onClick={(e) => { e.stopPropagation(); handleDeleteDeck(deck.id); }} className="absolute bottom-4 right-4 p-2 text-gray-500 hover:text-red-400 z-10"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        ))}
                                        {decks.length === 0 && <p className="text-gray-500 col-span-3 text-center py-10">No decks yet. Create one to start learning!</p>}
                                    </div>
                                </div>
                            )}

                            {fcMode === 'view' && activeDeck && (
                                <div className="animate-in slide-in-from-right-8">
                                    <button onClick={() => setFcMode('list')} className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"><ArrowLeft className="w-4 h-4" /> Back to Decks</button>

                                    <div className="flex justify-between items-center mb-6">
                                        <div>
                                            <h2 className="text-3xl font-bold">{activeDeck.title}</h2>
                                            <p className="text-gray-400">{activeDeck.cards.length} Cards in this deck</p>
                                        </div>
                                        {activeDeck.cards.length > 0 && (
                                            <button onClick={() => { setCurrentCardIndex(0); setIsFlipped(false); setFcMode('study'); }}
                                                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-xl font-bold text-white shadow-lg hover:shadow-teal-500/25 hover:scale-105 transition-all flex items-center gap-2">
                                                <Sparkles className="w-5 h-5" /> Study Mode
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        {/* Add Card Form */}
                                        <div className="glass-panel p-6 rounded-2xl h-fit">
                                            <h3 className="font-bold mb-4 flex items-center gap-2"><Plus className="w-4 h-4" /> Add New Card</h3>
                                            <form onSubmit={handleAddCard} className="space-y-4">
                                                <div>
                                                    <label className="text-xs text-gray-500 uppercase font-bold ml-1">Front (Question)</label>
                                                    <textarea className="w-full bg-black/50 border border-gray-700 rounded-xl p-3 text-white mt-1 h-24" placeholder="e.g., What is mitochondria?" value={newCard.front} onChange={e => setNewCard({ ...newCard, front: e.target.value })} required />
                                                </div>
                                                <div>
                                                    <label className="text-xs text-gray-500 uppercase font-bold ml-1">Back (Answer)</label>
                                                    <textarea className="w-full bg-black/50 border border-gray-700 rounded-xl p-3 text-white mt-1 h-24" placeholder="e.g., Powerhouse of the cell" value={newCard.back} onChange={e => setNewCard({ ...newCard, back: e.target.value })} required />
                                                </div>
                                                <button className="w-full py-2 bg-indigo-600 rounded-lg font-bold hover:bg-indigo-500 transition-colors">Add Card</button>
                                            </form>
                                        </div>

                                        {/* Card List */}
                                        <div className="lg:col-span-2 space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                            {activeDeck.cards.map((card, idx) => (
                                                <div key={card.id} className="glass-panel p-4 rounded-xl flex gap-4 items-center group">
                                                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm shrink-0">{idx + 1}</div>
                                                    <div className="flex-1 grid grid-cols-2 gap-4">
                                                        <div className="font-medium">{card.front}</div>
                                                        <div className="text-gray-400 border-l border-white/10 pl-4">{card.back}</div>
                                                    </div>
                                                </div>
                                            ))}
                                            {activeDeck.cards.length === 0 && <div className="text-center py-10 text-gray-500 italic border-2 border-dashed border-gray-800 rounded-2xl">No cards yet. Add some on the left!</div>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {fcMode === 'study' && activeDeck && activeDeck.cards.length > 0 && (
                                <div className="h-full flex flex-col items-center justify-center animate-in zoom-in-95">
                                    <button onClick={() => setFcMode('view')} className="absolute top-4 left-4 flex items-center gap-2 text-gray-400 hover:text-white"><ArrowLeft className="w-4 h-4" /> Exit Study</button>

                                    <div className="mb-4 text-center">
                                        <h2 className="text-xl font-bold">{activeDeck.title}</h2>
                                        <p className="text-primary font-mono text-sm">Card {currentCardIndex + 1} of {activeDeck.cards.length}</p>
                                    </div>

                                    <div className="relative w-full max-w-2xl h-96 perspective-1000 cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
                                        <motion.div
                                            className="w-full h-full relative transform-style-3d transition-all duration-500"
                                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                                            transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                        >
                                            {/* FRONT */}
                                            <div className="absolute inset-0 backface-hidden glass-panel border-2 border-indigo-500/30 rounded-3xl flex flex-col items-center justify-center p-12 text-center shadow-[0_0_50px_rgba(79,70,229,0.1)] group-hover:border-indigo-500/50 transition-colors bg-[#0D0D12]">
                                                <span className="absolute top-6 left-6 text-xs font-bold text-indigo-400 uppercase tracking-widest border border-indigo-500/30 px-2 py-1 rounded">Question</span>
                                                <h3 className="text-3xl font-bold leading-tight">{activeDeck.cards[currentCardIndex].front}</h3>
                                                <p className="absolute bottom-6 text-gray-500 text-sm flex items-center gap-2"><RotateCcw className="w-3 h-3" /> Click to flip</p>
                                            </div>

                                            {/* BACK */}
                                            <div className="absolute inset-0 backface-hidden glass-panel border-2 border-emerald-500/30 rounded-3xl flex flex-col items-center justify-center p-12 text-center shadow-[0_0_50px_rgba(16,185,129,0.1)] bg-[#0D0D12]"
                                                style={{ transform: "rotateY(180deg)" }}>
                                                <span className="absolute top-6 left-6 text-xs font-bold text-emerald-400 uppercase tracking-widest border border-emerald-500/30 px-2 py-1 rounded">Answer</span>
                                                <h3 className="text-3xl font-bold leading-tight text-emerald-100">{activeDeck.cards[currentCardIndex].back}</h3>
                                            </div>
                                        </motion.div>
                                    </div>

                                    <div className="flex items-center gap-6 mt-12">
                                        <button
                                            onClick={() => { if (currentCardIndex > 0) { setCurrentCardIndex(curr => curr - 1); setIsFlipped(false); } }}
                                            disabled={currentCardIndex === 0}
                                            className="p-4 rounded-full glass-panel hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                        >
                                            <ArrowLeft className="w-6 h-6" />
                                        </button>

                                        <div className="w-full max-w-xs bg-gray-800 h-2 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300" style={{ width: `${((currentCardIndex + 1) / activeDeck.cards.length) * 100}%` }} />
                                        </div>

                                        <button
                                            onClick={() => { if (currentCardIndex < activeDeck.cards.length - 1) { setCurrentCardIndex(curr => curr + 1); setIsFlipped(false); } }}
                                            disabled={currentCardIndex === activeDeck.cards.length - 1}
                                            className="p-4 rounded-full glass-panel hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                        >
                                            <ArrowRight className="w-6 h-6" />
                                        </button>
                                    </div>
                                </div>
                            )}

                        </div>
                    )}

                    {/* MINDSPACE TAB */}
                    {activeTab === 'mindspace' && (
                        <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-teal-900/20 to-void">
                            <div className="p-4 border-b border-white/10 flex justify-between items-center">
                                <h2 className="font-bold text-lg text-teal-300 flex items-center gap-2"><Heart className="w-5 h-5" /> MindSpace Sanctuary</h2>
                                <div className="flex bg-black/40 rounded-lg p-1">
                                    <button onClick={() => setMindSpaceMode('chat')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${mindSpaceMode === 'chat' ? 'bg-teal-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>Chat</button>
                                    <button onClick={() => setMindSpaceMode('train')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${mindSpaceMode === 'train' ? 'bg-teal-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>Train</button>
                                </div>
                            </div>

                            {mindSpaceMode === 'chat' ? (
                                <>
                                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                        <div className="text-center text-gray-500 text-sm mb-8">
                                            <p>This conversation is private. Teachers cannot see your messages.</p>
                                            <p>The AI only summarizes your emotional state to help your teacher support you better.</p>
                                        </div>

                                        {psychMessages.map((msg, idx) => (
                                            <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                                            >
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-teal-600' : 'bg-gray-700'}`}>
                                                    {msg.role === 'ai' ? <Sparkles className="w-5 h-5 text-white" /> : <UserIcon className="w-5 h-5 text-white" />}
                                                </div>
                                                <div className={`max-w-[80%] p-4 rounded-2xl border ${msg.role === 'ai' ? 'bg-teal-500/10 border-teal-500/30 text-teal-100 rounded-tl-none' : 'bg-white/5 border-white/10 rounded-tr-none'}`}>
                                                    {msg.content}
                                                </div>
                                            </motion.div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    <div className="p-4 glass-panel border-t border-glass-border">
                                        <form onSubmit={handlePsychSendMessage} className="relative">
                                            <input type="text" value={psychInput} onChange={(e) => setPsychInput(e.target.value)}
                                                placeholder="How are you really feeling?..."
                                                className="w-full dark:bg-black/50 bg-white border dark:border-gray-700 border-gray-200 rounded-lg p-3 dark:text-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-teal-700" />
                                            <button type="submit" className="absolute right-2 top-2 p-1.5 bg-teal-600 rounded-lg text-white hover:bg-teal-500"><Send className="w-4 h-4" /></button>
                                        </form>
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col p-8 overflow-y-auto">
                                    {!msQuiz ? (
                                        <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in zoom-in-95">
                                            <div className="w-24 h-24 bg-teal-500/20 rounded-full flex items-center justify-center animate-pulse">
                                                <BrainCircuit className="w-12 h-12 text-teal-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold dark:text-white text-indigo-950">Adaptive Knowledge Training</h3>
                                                <p className="text-gray-400 max-w-md mx-auto mt-2">Generate a personalized 3-question quiz based on your recent performance weaknesses. The difficulty adjusts automatically.</p>
                                            </div>
                                            <button
                                                onClick={async () => {
                                                    setMsQuizLoading(true);
                                                    try {
                                                        const res = await api.post('/mindspace/quiz');
                                                        setMsQuiz(res.data);
                                                        setMsQuizAnswers({});
                                                        setMsQuizResult(null);
                                                    } catch (e) { alert("Failed to generate details."); }
                                                    finally { setMsQuizLoading(false); }
                                                }}
                                                disabled={msQuizLoading}
                                                className="px-8 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl font-bold text-white shadow-lg hover:scale-105 transition-all disabled:opacity-50"
                                            >
                                                {msQuizLoading ? "Analyzing & Generating..." : "Generate My Quiz 🚀"}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="max-w-2xl mx-auto w-full animate-in slide-in-from-right-4">
                                            <button onClick={() => setMsQuiz(null)} className="mb-4 text-sm text-gray-400 hover:text-white flex items-center gap-1">← Back</button>

                                            {!msQuizResult ? (
                                                <div className="glass-panel p-8 rounded-2xl border-t-4 border-teal-500">
                                                    <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                                                        <div>
                                                            <h2 className="text-2xl font-bold">Topic: {msQuiz.topic}</h2>
                                                            <span className="text-xs bg-teal-500/20 text-teal-300 px-2 py-1 rounded border border-teal-500/30">Difficulty: {msQuiz.difficulty}</span>
                                                        </div>
                                                        <BrainCircuit className="text-teal-500 w-8 h-8" />
                                                    </div>

                                                    <div className="space-y-8">
                                                        {msQuiz.questions.map((q, idx) => (
                                                            <div key={idx} className="space-y-3">
                                                                <div className="font-medium text-lg leading-relaxed">{idx + 1}. {q.question}</div>
                                                                <div className="grid gap-2 pl-4">
                                                                    {q.options.map((opt, oid) => (
                                                                        <label key={oid} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${msQuizAnswers[idx] === opt ? 'bg-teal-500/20 border-teal-500 text-teal-100' : 'border-gray-700 hover:bg-white/5'}`}>
                                                                            <input type="radio" name={`ms-q-${idx}`} className="hidden"
                                                                                onChange={() => setMsQuizAnswers({ ...msQuizAnswers, [idx]: opt })}
                                                                                checked={msQuizAnswers[idx] === opt}
                                                                            />
                                                                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${msQuizAnswers[idx] === opt ? 'border-teal-500 bg-teal-500' : 'border-gray-500'}`}>
                                                                                {msQuizAnswers[idx] === opt && <div className="w-2 h-2 rounded-full bg-white" />}
                                                                            </div>
                                                                            <span>{opt}</span>
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    <button
                                                        onClick={() => {
                                                            let correctCount = 0;
                                                            msQuiz.questions.forEach((q, i) => {
                                                                if (msQuizAnswers[i] === q.correct) correctCount++;
                                                            });
                                                            setMsQuizResult({
                                                                score: Math.round((correctCount / msQuiz.questions.length) * 100),
                                                                total: msQuiz.questions.length,
                                                                correct: correctCount
                                                            });
                                                        }}
                                                        disabled={Object.keys(msQuizAnswers).length < msQuiz.questions.length}
                                                        className="w-full mt-8 py-3 bg-teal-600 hover:bg-teal-500 rounded-xl font-bold text-white shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        Submit Quiz Check
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="glass-panel p-8 rounded-2xl text-center animate-in zoom-in-95">
                                                    <div className="w-24 h-24 mx-auto bg-gradient-to-br from-teal-400 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-teal-500/30">
                                                        <span className="text-4xl font-bold text-white">{msQuizResult.score}%</span>
                                                    </div>
                                                    <h2 className="text-2xl font-bold text-white mb-2">{msQuizResult.score === 100 ? 'Perfect! 🌟' : 'Good Practice! 📚'}</h2>
                                                    <p className="text-gray-300 mb-6">You got {msQuizResult.correct} out of {msQuizResult.total} correct.</p>
                                                    <div className="grid gap-3 text-left bg-white/5 p-4 rounded-xl mb-6">
                                                        {msQuiz.questions.map((q, i) => (
                                                            <div key={i} className={`p-2 rounded ${msQuizAnswers[i] === q.correct ? 'text-green-400' : 'text-red-400'}`}>
                                                                <span className="font-bold mr-2">{i + 1}.</span>
                                                                {q.question}
                                                                <div className="text-xs text-gray-500 ml-4 mt-1">Correct: {q.correct}</div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <button onClick={() => { setMsQuiz(null); setMsQuizResult(null); }} className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg">Train Again</button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Footer />
            <ToolsOverlay />

            {/* Bottom Navigation Bar (Mobile) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 glass-panel border-t border-glass-border z-50 flex justify-around items-center px-2 pb-safe">
                {[
                    { id: 'coach', icon: Bot, label: 'Coach' },
                    { id: 'chat', icon: UserIcon, label: 'Chat' },
                    { id: 'homework', icon: Sparkles, label: 'Work' },
                    { id: 'announcements', icon: AlertTriangle, label: 'News' },
                    { id: 'mindspace', icon: Heart, label: 'Mind' },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === tab.id ? 'text-primary' : 'text-gray-400'}`}
                    >
                        <motion.div
                            whileTap={{ scale: 0.9 }}
                            className={`p-1.5 rounded-xl ${activeTab === tab.id ? 'bg-primary/20' : ''}`}
                        >
                            <tab.icon className="w-5 h-5" />
                        </motion.div>
                        <span className="text-[10px] font-medium">{tab.label}</span>
                    </button>
                ))}
                <button
                    onClick={() => { setTempProfile({ full_name: user?.full_name, learning_style: user?.learning_style, education_level: user?.education_level, bio: user?.bio || '' }); setShowSettings(true); }}
                    className="flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-400"
                >
                    <div className="p-1.5 rounded-xl">
                        <Settings className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-medium">Set</span>
                </button>
            </div>

            {/* SETTINGS MODAL */}
            {showSettings && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-panel p-8 rounded-2xl w-full max-w-md animate-in zoom-in-95">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Settings className="text-primary" /> Profile Settings</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                                <input className="w-full bg-black/50 border border-gray-700 rounded-xl p-3 text-white mt-1"
                                    value={tempProfile.full_name}
                                    onChange={e => setTempProfile({ ...tempProfile, full_name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Bio</label>
                                <textarea className="w-full dark:bg-black/50 bg-white border dark:border-gray-700 border-gray-200 rounded-lg p-3 dark:text-white text-slate-900 mt-1 h-24 resize-none"
                                    value={tempProfile.bio}
                                    placeholder="Tell us about yourself..."
                                    onChange={e => setTempProfile({ ...tempProfile, bio: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Learning Style</label>
                                <div className="grid grid-cols-2 gap-2 mt-1">
                                    {['Visual', 'Auditory', 'Kinesthetic', 'Reading/Writing'].map(style => (
                                        <button key={style}
                                            onClick={() => setTempProfile({ ...tempProfile, learning_style: style })}
                                            className={`p-2 rounded-lg text-sm border transition-all ${tempProfile.learning_style === style ? 'bg-primary/20 border-primary text-white' : 'border-gray-700 hover:bg-white/5 text-gray-400'}`}
                                        >
                                            {style === 'Visual' ? '👁️ ' : style === 'Auditory' ? '👂 ' : style === 'Kinesthetic' ? '🖐️ ' : '📖 '} {style}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setShowSettings(false)} className="flex-1 py-3 rounded-xl hover:bg-white/5 text-gray-400">Cancel</button>
                            <button onClick={async () => {
                                try {
                                    const res = await api.put('/students/me', tempProfile);
                                    updateUser(res.data);
                                    setShowSettings(false);
                                    alert("Profile Updated! 🚀");
                                } catch (e) { alert("Failed to update"); }
                            }} className="flex-1 py-3 bg-primary rounded-xl font-bold text-white hover:bg-primary/80">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div >
    );
};

const ToolsOverlay = () => {
    const [showGraph, setShowGraph] = useState(false);
    const [flashcards, setFlashcards] = useState(null);
    const [flipped, setFlipped] = useState({});

    useEffect(() => {
        const toggle = () => setShowGraph(prev => !prev);
        const genCards = async (e) => {
            const topic = e.detail;
            try {
                // Generate
                const res = await api.post('/tools/flashcards', { topic });
                setFlashcards(res.data);
                setShowGraph(false);
            } catch (e) {
                alert("Failed to generate cards");
            }
        };

        window.addEventListener('toggle-graph', toggle);
        window.addEventListener('generate-cards', genCards);
        return () => {
            window.removeEventListener('toggle-graph', toggle);
            window.removeEventListener('generate-cards', genCards);
        }
    }, []);

    if (!showGraph && !flashcards) return null;

    return (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8">
            <div className="relative glass-panel p-8 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <button
                    onClick={() => { setShowGraph(false); setFlashcards(null); }}
                    className="absolute top-4 right-4 p-2 bg-red-500/20 text-red-400 rounded-full"
                >
                    <LogOut className="w-4 h-4" />
                </button>

                {showGraph && (
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-6 text-indigo-400">Knowledge Graph</h2>
                        <div className="flex gap-8 justify-center flex-wrap">
                            {/* Simple CSS Graph Visualization */}
                            <div className="relative w-32 h-32 rounded-full border-4 border-green-500 flex items-center justify-center bg-green-500/20">
                                <span className="font-bold">Physics</span>
                            </div>
                            <div className="relative w-32 h-32 rounded-full border-4 border-yellow-500 flex items-center justify-center bg-yellow-500/20">
                                <span className="font-bold">Gravity</span>
                            </div>
                            <div className="relative w-32 h-32 rounded-full border-4 border-gray-700 flex items-center justify-center bg-black/40">
                                <span className="text-gray-500">Forces</span>
                            </div>
                        </div>
                        <p className="mt-8 text-gray-400">Your visual brain map updates as you learn.</p>
                    </div>
                )}

                {flashcards && (
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-6 text-cyan-400">Smart Flashcards</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {flashcards.map((card, i) => (
                                <div
                                    key={i}
                                    onClick={() => setFlipped(p => ({ ...p, [i]: !p[i] }))}
                                    className="h-64 cursor-pointer perspective-1000"
                                >
                                    <motion.div
                                        className="relative w-full h-full text-center transition-transform duration-500 transform-style-3d"
                                        animate={{ rotateY: flipped[i] ? 180 : 0 }}
                                    >
                                        {/* Front */}
                                        <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/30 rounded-xl flex items-center justify-center p-6 shadow-xl">
                                            <h3 className="text-xl font-bold text-white">{card.front}</h3>
                                            <p className="absolute bottom-4 text-xs text-gray-500">(Click to flip)</p>
                                        </div>
                                        {/* Back */}
                                        <div
                                            className="absolute inset-0 backface-hidden bg-gradient-to-br from-cyan-900 to-slate-900 border border-cyan-500/30 rounded-xl flex items-center justify-center p-6 shadow-xl"
                                            style={{ transform: 'rotateY(180deg)' }}
                                        >
                                            <p className="text-lg text-cyan-100">{card.back}</p>
                                        </div>
                                    </motion.div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
