import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { LogOut, LayoutDashboard, AlertTriangle, Users, BookOpen, Plus, Search, BrainCircuit, X, Download, TrendingUp, Activity, User as UserIcon, Trash2, BarChart2, Settings, Sparkles, Send, Trophy, Award } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ReactMarkdown from 'react-markdown';
// import remarkGfm from 'remark-gfm'; // Disabled for stability
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const TeacherDashboard = () => {
    const { logout, user, updateUser } = useAuth();
    const [stats, setStats] = useState(null);
    const [activeTab, setActiveTab] = useState('overview'); // overview, class, homework
    const [showSettings, setShowSettings] = useState(false);
    const [tempName, setTempName] = useState('');
    const [tempBio, setTempBio] = useState('');
    const [students, setStudents] = useState([]);
    const [pendingStudents, setPendingStudents] = useState([]);
    const [homeworkForm, setHomeworkForm] = useState({ title: '', description: '', subject: 'Math', content: [] });
    const [announcements, setAnnouncements] = useState([]);
    const [resources, setResources] = useState([]);
    const [newMsg, setNewMsg] = useState({ title: '', content: '' });
    const [newRes, setNewRes] = useState({ title: '', description: '', url: '', type: 'Link' });
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentAnalytics, setStudentAnalytics] = useState(null);
    const [generatedReport, setGeneratedReport] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // Quiz Creator State
    const [quizMode, setQuizMode] = useState('simple');
    const [manualQuestions, setManualQuestions] = useState([]);
    const [currentQ, setCurrentQ] = useState({ question: '', options: ['', '', '', ''], correct: '' });

    // Stats Modal State
    const [showStatsModal, setShowStatsModal] = useState(false);
    const [homeworkStats, setHomeworkStats] = useState(null);

    // Fetch initial stats
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/teacher/dashboard');
                setStats(res.data);
            } catch (err) { console.error(err); }
        };
        fetchStats();
    }, []);

    // Tab Data Loading
    useEffect(() => {
        if (activeTab === 'class') { fetchStudents(); fetchPendingStudents(); }
        if (activeTab === 'announcements') fetchAnnouncements();
        if (activeTab === 'resources') fetchResources();
        if (activeTab === 'homework') fetchTeacherHomeworks();
    }, [activeTab]);

    const fetchStudents = async () => { try { const res = await api.get('/teacher/students'); setStudents(res.data); } catch (e) { } };
    const fetchPendingStudents = async () => { try { const res = await api.get('/teacher/students?pending=true'); setPendingStudents(res.data); } catch (e) { } };

    // Chat State
    const [contacts, setContacts] = useState([]);
    const [activeChatUser, setActiveChatUser] = useState(null);
    const [privateMessages, setPrivateMessages] = useState([]);
    const [msgInput, setMsgInput] = useState('');

    const fetchContacts = async () => { try { const res = await api.get('/messages/contacts'); setContacts(res.data); } catch (e) { } };

    const openPrivateChat = async (contact) => {
        setActiveChatUser(contact);
        try {
            const res = await api.get(`/messages/${contact.id}`);
            setPrivateMessages(res.data);
            fetchContacts(); // Refresh unread counts
        } catch (e) { }
    };

    const sendPrivateMessage = async (e) => {
        e.preventDefault();
        if (!msgInput.trim() || !activeChatUser) return;
        try {
            const res = await api.post('/messages/', { receiver_id: activeChatUser.id, content: msgInput });
            setPrivateMessages([...privateMessages, res.data]);
            setMsgInput('');
        } catch (e) { alert("Failed to send"); }
    };

    const handleApprove = async (id) => {
        try {
            await api.post(`/teacher/students/${id}/approve`);
            fetchPendingStudents();
            fetchStudents();
            // alert("Student Approved!");
        } catch (e) { alert("Failed to approve"); }
    };
    const [createdHomeworks, setCreatedHomeworks] = useState([]);
    const fetchTeacherHomeworks = async () => { try { const res = await api.get('/teacher/homeworks'); setCreatedHomeworks(res.data); } catch (e) { } };
    const fetchAnnouncements = async () => { try { const res = await api.get('/extras/announcements'); setAnnouncements(res.data); } catch (e) { } };
    const fetchResources = async () => { try { const res = await api.get('/extras/resources'); setResources(res.data); } catch (e) { } };

    // ... (Existing Handlers kept concise for brevity in this replace block, but logic is same)
    const handlePostAnnouncement = async (e) => { e.preventDefault(); try { await api.post('/extras/announcements', newMsg); alert("Posted!"); setNewMsg({ title: '', content: '' }); fetchAnnouncements(); } catch (e) { alert("Error"); } };
    const handleDeleteAnnouncement = async (id) => { if (!window.confirm("Delete?")) return; try { await api.delete(`/extras/announcements/${id}`); fetchAnnouncements(); } catch (e) { } };

    const handleUploadResource = async (e) => { e.preventDefault(); try { await api.post('/extras/resources', newRes); alert("Uploaded!"); setNewRes({ title: '', description: '', url: '', type: 'Link' }); fetchResources(); } catch (e) { alert("Error"); } };
    const handleDeleteResource = async (id) => { if (!window.confirm("Delete?")) return; try { await api.delete(`/extras/resources/${id}`); fetchResources(); } catch (e) { } };

    const handleDeleteHomework = async (id) => { if (!window.confirm("Delete Quiz? All submissions will be lost.")) return; try { await api.delete(`/teacher/homework/${id}`); fetchTeacherHomeworks(); } catch (e) { } };

    const handleViewHomeworkStats = async (id) => {
        try {
            const res = await api.get(`/teacher/homework/${id}/stats`);
            setHomeworkStats(res.data);
            setShowStatsModal(true);
        } catch (e) { alert("Could not fetch stats"); }
    };
    const addManualQuestion = () => { if (!currentQ.question || !currentQ.correct) return alert("Fill all fields"); setManualQuestions([...manualQuestions, currentQ]); setCurrentQ({ question: '', options: ['', '', '', ''], correct: '' }); };

    // Detailed Analytics Logic
    const openStudentDetails = async (student) => {
        setSelectedStudent(student);
        setStudentAnalytics(null);
        setGeneratedReport(null);
        try {
            const res = await api.get(`/teacher/students/${student.id}/analytics`);
            setStudentAnalytics(res.data);
        } catch (e) { alert("Could not load analytics"); }
    };

    const handleGenerateReport = async () => {
        if (!selectedStudent) return;
        setIsGenerating(true);
        try {
            const res = await api.post(`/teacher/students/${selectedStudent.id}/report`, { notes: "Please emphasize improvement areas." });
            setGeneratedReport(res.data.report);
        } catch (e) { alert("Report generation failed"); }
        setIsGenerating(false);
    };

    const handleAssignHomework = async (e) => {
        e.preventDefault();
        let finalContent = quizMode === 'simple' ?
            [{ "question": "What is the derivative of x^2?", "options": ["x", "2x", "x^2", "0"], "correct": "2x" }] : manualQuestions;
        try {
            await api.post('/teacher/homework', { ...homeworkForm, content: finalContent });
            alert("Homework Assigned!");
            setHomeworkForm({ title: '', description: '', subject: 'Math', content: [] });
            setManualQuestions([]);
        } catch (e) { alert("Failed to assign"); }
    };

    return (
        <div className="flex flex-col h-screen bg-void dark:text-white text-slate-900 overflow-hidden font-sans selection:bg-teal-500/30">
            <Navbar />

            <div className="flex-1 flex overflow-hidden relative">
                {/* Sidebar */}
                <div className="w-20 md:w-64 glass-panel border-r border-glass-border flex flex-col p-4 z-10 space-y-2">
                    <button onClick={() => setActiveTab('overview')} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'overview' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><LayoutDashboard className="w-5 h-5" /> <span className="hidden md:inline font-medium">Overview</span></button>
                    <button onClick={() => { setActiveTab('leaderboard'); fetchStudents(); }} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'leaderboard' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><Trophy className="w-5 h-5" /> <span className="hidden md:inline font-medium">Leaderboard</span></button>
                    <button onClick={() => setActiveTab('class')} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'class' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><Users className="w-5 h-5" /> <span className="hidden md:inline font-medium">My Class</span></button>
                    <button onClick={() => setActiveTab('homework')} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'homework' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><BookOpen className="w-5 h-5" /> <span className="hidden md:inline font-medium">Assign HW</span></button>
                    <button onClick={() => setActiveTab('announcements')} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'announcements' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><AlertTriangle className="w-5 h-5" /> <span className="hidden md:inline font-medium">Announce</span></button>
                    <button onClick={() => setActiveTab('resources')} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'resources' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><BrainCircuit className="w-5 h-5" /> <span className="hidden md:inline font-medium">Resources</span></button>
                    <button onClick={() => { setActiveTab('messages'); fetchContacts(); }} className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${activeTab === 'messages' ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}><UserIcon className="w-5 h-5" /> <span className="hidden md:inline font-medium">Messages</span></button>

                    <div className="mt-auto space-y-2 border-t border-glass-border pt-4">
                        <button onClick={() => { setTempName(user?.full_name || ''); setTempBio(user?.bio || ''); setShowSettings(true); }} className="w-full p-3 rounded-xl flex items-center gap-3 hover:bg-white/5 text-gray-400 transition-all">
                            <Settings className="w-5 h-5" /> <span className="hidden md:inline font-medium">Settings</span>
                        </button>
                        <button onClick={logout} className="w-full p-3 rounded-xl flex items-center gap-3 hover:bg-red-500/10 text-red-400 transition-all">
                            <LogOut className="w-5 h-5" /> <span className="hidden md:inline font-medium">Logout</span>
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-8 overflow-y-auto relative">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="h-full"
                    >
                        {/* OVERVIEW TAB */}
                        {activeTab === 'overview' && (
                            <>
                                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-400 mb-8">
                                    Instructor Center
                                </h2>
                                {/* Main Stats */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                                    <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
                                        <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Users className="w-24 h-24" /></div>
                                        <div className="text-gray-400 dark:text-gray-400 text-slate-500 text-sm font-medium uppercase">Total Students</div>
                                        <div className="text-4xl font-bold mt-2 dark:text-white text-indigo-900">{stats?.total_students || 0}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group border-red-500/30 bg-red-500/5">
                                        <div className="absolute right-0 top-0 p-4 opacity-10 text-red-500 group-hover:scale-110 transition-transform"><AlertTriangle className="w-24 h-24" /></div>
                                        <div className="text-red-400 text-sm font-medium uppercase">High Risk Students</div>
                                        <div className="text-4xl font-bold mt-2 text-red-500">{stats?.at_risk_count || 0}</div>
                                    </div>
                                    <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group border-teal-500/30 bg-teal-500/5">
                                        <div className="absolute right-0 top-0 p-4 opacity-10 text-teal-500 group-hover:scale-110 transition-transform"><TrendingUp className="w-24 h-24" /></div>
                                        <div className="text-teal-400 text-sm font-medium uppercase">Avg Engagement</div>
                                        <div className="text-4xl font-bold mt-2 text-teal-500">76%</div>
                                    </div>
                                </div>

                                <div className="glass-panel rounded-2xl overflow-hidden mb-8">
                                    <div className="p-6 border-b border-glass-border flex justify-between items-center">
                                        <h2 className="text-xl font-semibold flex items-center gap-2 dark:text-white text-indigo-900"><Activity className="w-5 h-5 text-red-400" /> At-Risk Students</h2>
                                        <button className="text-sm text-teal-400 hover:text-teal-500" onClick={() => setActiveTab('class')}>View All &rarr;</button>
                                    </div>
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-white/5"><th className="p-4 text-sm font-medium dark:text-gray-400 text-slate-500">Student</th><th className="p-4 text-sm font-medium dark:text-gray-400 text-slate-500">Risk Score</th><th className="p-4 text-sm font-medium dark:text-gray-400 text-slate-500">Primary Reason</th><th className="p-4 text-sm font-medium dark:text-gray-400 text-slate-500">Action</th></tr>
                                        </thead>
                                        <tbody>
                                            {stats?.student_risks?.map((s, i) => (
                                                <tr key={i} className="border-b border-glass-border hover:bg-white/5 transition-colors">
                                                    <td className="p-4 font-bold dark:text-white text-indigo-900">{s.student_name}</td>
                                                    <td className="p-4"><span className="px-2 py-1 rounded bg-red-500/20 text-red-500 font-bold">{s.risk_score}%</span></td>
                                                    <td className="p-4">
                                                        {s.reason.includes("Engagement") ? (
                                                            <span className="flex items-center gap-2 text-yellow-400"><TrendingUp className="w-4 h-4 rotate-180" /> Low Engagement</span>
                                                        ) : (
                                                            <span className="flex items-center gap-2 text-red-400"><Activity className="w-4 h-4" /> Critically Inactive</span>
                                                        )}
                                                    </td>
                                                    <td className="p-4"><button className="text-indigo-400 hover:underline hover:text-indigo-300 flex items-center gap-1">Review Case <Sparkles className="w-3 h-3" /></button></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {/* CLASS TAB */}
                        {activeTab === 'class' && (
                            <div>
                                <h2 className="text-2xl font-bold mb-6">Class Roster & Analytics</h2>

                                {pendingStudents.length > 0 && (
                                    <div className="mb-8 p-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
                                        <h3 className="text-xl font-bold text-yellow-500 mb-4 flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> Pending Approvals</h3>
                                        <div className="space-y-4">
                                            {pendingStudents.map(s => (
                                                <div key={s.id} className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-white/5">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center font-bold text-gray-400">{s.full_name[0]}</div>
                                                        <div>
                                                            <div className="font-bold text-white">{s.full_name}</div>
                                                            <div className="text-sm text-gray-400">{s.email}</div>
                                                        </div>
                                                    </div>
                                                    <button onClick={() => handleApprove(s.id)} className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold flex items-center gap-2 transition-all">
                                                        <Plus className="w-4 h-4" /> Approve
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {students.map(s => (
                                        <div key={s.id} onClick={() => openStudentDetails(s)} className="glass-panel p-6 rounded-2xl hover:bg-white/5 cursor-pointer transition-all hover:scale-[1.02] group relative border border-transparent hover:border-teal-500/30">
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xl">{s.full_name[0]}</div>
                                                <div>
                                                    <div className="font-bold text-lg group-hover:text-teal-400 transition-colors">{s.full_name}</div>
                                                    <div className="text-sm text-gray-400">{s.email}</div>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                                                <div className="dark:bg-black/20 bg-slate-100 p-2 rounded-lg">
                                                    <div className="text-gray-500 text-xs uppercase mb-1">Engagement</div>
                                                    <div className={`font-bold ${s.engagement > 70 ? 'text-teal-400' : 'text-yellow-400'}`}>{s.engagement}%</div>
                                                </div>
                                                <div className="dark:bg-black/20 bg-slate-100 p-2 rounded-lg">
                                                    <div className="text-gray-500 text-xs uppercase mb-1">Risk Score</div>
                                                    <div className={`font-bold ${s.risk_score < 30 ? 'text-teal-400' : 'text-red-400'}`}>{s.risk_score}%</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ANNOUNCEMENTS TAB */}
                        {activeTab === 'announcements' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <form onSubmit={handlePostAnnouncement} className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
                                    <h3 className="text-xl font-bold mb-4">Post Announcement</h3>
                                    <input className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" placeholder="Title" value={newMsg.title} onChange={e => setNewMsg({ ...newMsg, title: e.target.value })} />
                                    <textarea className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" rows="4" placeholder="Message content..." value={newMsg.content} onChange={e => setNewMsg({ ...newMsg, content: e.target.value })} />
                                    <button className="w-full py-2 bg-teal-600 rounded-lg font-bold">Post to Class</button>
                                </form>
                                <div className="space-y-4">
                                    <h3 className="text-xl font-bold mb-4">Recent Posts</h3>
                                    {announcements.map(a => (
                                        <div key={a.id} className="glass-panel p-4 rounded-xl border-l-4 border-teal-500 relative group">
                                            <div className="font-bold text-lg">{a.title}</div>
                                            <div className="text-gray-300 text-sm mt-1">{a.content}</div>
                                            <div className="text-xs text-gray-500 mt-2">{new Date(a.timestamp).toLocaleDateString()} by {a.author_name}</div>
                                            <button onClick={() => handleDeleteAnnouncement(a.id)} className="absolute top-2 right-2 p-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* RESOURCES TAB */}
                        {activeTab === 'resources' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <form onSubmit={handleUploadResource} className="glass-panel p-6 rounded-2xl space-y-4 h-fit">
                                    <h3 className="text-xl font-bold mb-4">Upload Resource</h3>
                                    <input className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" placeholder="Title" value={newRes.title} onChange={e => setNewRes({ ...newRes, title: e.target.value })} />
                                    <input className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" placeholder="Description" value={newRes.description} onChange={e => setNewRes({ ...newRes, description: e.target.value })} />
                                    <input className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" placeholder="URL (PDF/Video)" value={newRes.url} onChange={e => setNewRes({ ...newRes, url: e.target.value })} />
                                    <select className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" value={newRes.type} onChange={e => setNewRes({ ...newRes, type: e.target.value })}>
                                        <option value="Link">Link</option><option value="PDF">PDF</option><option value="Video">Video</option>
                                    </select>
                                    <button className="w-full py-2 bg-emerald-600 rounded-lg font-bold">Share Resource</button>
                                </form>
                                <div className="space-y-4">
                                    <h3 className="text-xl font-bold mb-4">Library</h3>
                                    {resources.map(r => (
                                        <div key={r.id} className="glass-panel p-4 rounded-xl flex items-center justify-between group">
                                            <div>
                                                <div className="font-bold text-lg">{r.title}</div>
                                                <div className="text-sm text-gray-400">{r.description}</div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <a href={r.url} target="_blank" rel="noreferrer" className="px-3 py-1 bg-white/10 rounded hover:bg-white/20 text-sm">Open {r.type}</a>
                                                <button onClick={() => handleDeleteResource(r.id)} className="p-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* LEADERBOARD TAB */}
                        {activeTab === 'leaderboard' && (
                            <div className="max-w-4xl mx-auto">
                                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500 mb-8 flex items-center gap-3">
                                    <Trophy className="w-8 h-8 text-yellow-400" /> Class Standings
                                </h2>

                                <div className="grid grid-cols-1 gap-4">
                                    {students.sort((a, b) => b.average_grade - a.average_grade).map((s, index) => {
                                        let rankColor = "bg-white/5 border-white/5";
                                        let rankIcon = <span className="font-mono text-xl text-gray-500">#{index + 1}</span>;
                                        let glow = "";

                                        if (index === 0) {
                                            rankColor = "bg-yellow-500/10 border-yellow-500/50";
                                            rankIcon = <Trophy className="w-8 h-8 text-yellow-500 drop-shadow-glow animate-pulse" />;
                                            glow = "shadow-[0_0_30px_rgba(234,179,8,0.2)]";
                                        } else if (index === 1) {
                                            rankColor = "bg-slate-400/10 border-slate-400/50";
                                            rankIcon = <Award className="w-8 h-8 text-slate-400" />;
                                        } else if (index === 2) {
                                            rankColor = "bg-orange-700/10 border-orange-700/50";
                                            rankIcon = <Award className="w-8 h-8 text-orange-700" />;
                                        }

                                        return (
                                            <motion.div
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                key={s.id}
                                                className={`p-6 rounded-2xl border flex items-center gap-6 relative overflow-hidden backdrop-blur-md transition-all hover:scale-[1.02] ${rankColor} ${glow}`}
                                            >
                                                <div className="flex items-center justify-center w-12 text-center z-10">
                                                    {rankIcon}
                                                </div>

                                                <div className="flex-1 z-10">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-lg">
                                                            {s.full_name[0]}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-bold dark:text-white text-slate-900">{s.full_name}</h3>
                                                            <p className="text-sm dark:text-gray-400 text-slate-500">{s.email}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-right z-10">
                                                    <div className="text-xs uppercase font-bold dark:text-gray-500 text-slate-400 mb-1">Average Grade</div>
                                                    <div className={`text-3xl font-bold ${index === 0 ? 'text-yellow-400' : 'dark:text-white text-slate-800'}`}>
                                                        {s.average_grade}%
                                                    </div>
                                                </div>

                                                {/* Background decoration for #1 */}
                                                {index === 0 && (
                                                    <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
                                                )}
                                            </motion.div>
                                        );
                                    })}

                                    {students.length === 0 && (
                                        <div className="text-center py-20 text-gray-500">
                                            <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                            <p className="text-xl">No students enrolled yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ASSIGN HOMEWORK TAB */}
                        {activeTab === 'homework' && (
                            <div className="max-w-3xl mx-auto">
                                <h2 className="text-2xl font-bold mb-6">Create Assignment</h2>
                                <div className="glass-panel p-8 rounded-2xl space-y-6">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Title</label>
                                        <input type="text" value={homeworkForm.title} onChange={e => setHomeworkForm({ ...homeworkForm, title: e.target.value })} className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" placeholder="Calculus Quiz 1" />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Description</label>
                                        <textarea value={homeworkForm.description} onChange={e => setHomeworkForm({ ...homeworkForm, description: e.target.value })} className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 dark:text-white text-slate-900" rows="2" placeholder="Instructions..." />
                                    </div>

                                    <div className="flex gap-4 mb-4">
                                        <button onClick={() => setQuizMode('simple')} className={`flex-1 py-2 rounded-lg border ${quizMode === 'simple' ? 'bg-teal-500/20 border-teal-500 text-teal-300' : 'border-gray-700 text-gray-500'}`}>🤖 AI Auto-Generate</button>
                                        <button onClick={() => setQuizMode('advanced')} className={`flex-1 py-2 rounded-lg border ${quizMode === 'advanced' ? 'bg-purple-500/20 border-purple-500 text-purple-300' : 'border-gray-700 text-gray-500'}`}>🛠 Manual Builder</button>
                                    </div>

                                    {quizMode === 'simple' ? (
                                        <div className="p-4 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-300 text-sm flex items-center gap-2">
                                            <BrainCircuit className="w-4 h-4" /> AI will generate questions automatically based on the title.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="p-4 dark:bg-black/30 bg-slate-100 rounded-lg border dark:border-gray-700 border-gray-200">
                                                <input className="w-full bg-transparent border-none outline-none dark:text-white text-slate-900 font-medium mb-2" placeholder="Type Question Here..." value={currentQ.question} onChange={e => setCurrentQ({ ...currentQ, question: e.target.value })} />
                                                <div className="grid grid-cols-2 gap-2">
                                                    {currentQ.options.map((opt, idx) => (
                                                        <div key={idx} className="flex items-center gap-2">
                                                            <input type="radio" name="correct" checked={currentQ.correct === opt && opt !== ''} onChange={() => setCurrentQ({ ...currentQ, correct: opt })} />
                                                            <input className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded p-2 text-sm dark:text-white text-slate-900" placeholder={`Option ${idx + 1}`} value={opt} onChange={e => {
                                                                const newOpts = [...currentQ.options]; newOpts[idx] = e.target.value;
                                                                setCurrentQ({ ...currentQ, options: newOpts });
                                                            }} />
                                                        </div>
                                                    ))}
                                                </div>
                                                <button onClick={addManualQuestion} className="w-full mt-3 py-2 bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 rounded text-sm">+ Add Question</button>
                                            </div>
                                            {manualQuestions.length > 0 && (
                                                <div className="space-y-2">
                                                    {manualQuestions.map((q, i) => (
                                                        <div key={i} className="p-3 bg-white/5 rounded flex justify-between">
                                                            <span>{i + 1}. {q.question}</span>
                                                            <span className="text-gray-400 text-sm">({q.options.length} opts)</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <button onClick={handleAssignHomework} className="w-full py-3 bg-gradient-to-r from-teal-600 to-emerald-600 rounded-lg font-bold text-white hover:scale-[1.02] transition-transform">
                                        {quizMode === 'simple' ? 'Assign & Auto-Generate 🚀' : `Publish Quiz (${manualQuestions.length} Questions) 📢`}
                                    </button>
                                </div>
                                <div className="mt-8 space-y-4">
                                    <h3 className="text-xl font-bold">Active Assignments</h3>
                                    {createdHomeworks.map(hw => (
                                        <div key={hw.id} className="glass-panel p-4 rounded-xl flex justify-between items-center group">
                                            <div>
                                                <div className="font-bold">{hw.title}</div>
                                                <div className="text-sm text-gray-400">{hw.description}</div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleViewHomeworkStats(hw.id)} className="p-2 bg-indigo-500/20 text-indigo-400 rounded hover:bg-indigo-500/30 font-medium text-sm flex items-center gap-2"><BarChart2 className="w-4 h-4" /> Stats</button>
                                                <button onClick={() => handleDeleteHomework(hw.id)} className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    ))}
                                    {createdHomeworks.length === 0 && <p className="text-gray-500 italic">No homeworks assigned yet.</p>}
                                </div>
                            </div>
                        )}

                        {/* MESSAGES TAB */}
                        {activeTab === 'messages' && (
                            <div className="flex h-full gap-6">
                                {/* Contacts List */}
                                <div className="w-1/3 glass-panel rounded-2xl p-4 flex flex-col">
                                    <h3 className="font-bold mb-4 text-lg">My Students</h3>
                                    <div className="space-y-2 overflow-y-auto flex-1 custom-scrollbar">
                                        {contacts.map(c => (
                                            <div key={c.id} onClick={() => openPrivateChat(c)}
                                                className={`p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 ${activeChatUser?.id === c.id ? 'bg-teal-600 shadow-lg' : 'hover:bg-white/5'}`}>
                                                <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center font-bold text-sm text-white shrink-0">
                                                    {c.name[0]}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-center">
                                                        <div className="font-bold text-sm truncate dark:text-gray-200 text-slate-800">{c.name}</div>
                                                        {c.unread_count > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{c.unread_count}</span>}
                                                    </div>
                                                    <div className="text-xs text-gray-400 truncate">{c.last_message || "No messages"}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Chat Window */}
                                <div className="flex-1 glass-panel rounded-2xl flex flex-col overflow-hidden relative">
                                    {activeChatUser ? (
                                        <>
                                            <div className="p-4 border-b border-glass-border bg-white/5 flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white">
                                                    {activeChatUser.name[0]}
                                                </div>
                                                <div>
                                                    <div className="font-bold">{activeChatUser.name}</div>
                                                    <div className="text-xs text-green-400 flex items-center gap-1">● Online</div>
                                                </div>
                                            </div>

                                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
                                                {privateMessages.map((msg) => (
                                                    <div key={msg.id} className={`flex ${msg.is_me ? 'justify-end' : 'justify-start'}`}>
                                                        <div className={`max-w-[70%] p-3 rounded-xl ${msg.is_me ? 'bg-teal-600 text-white rounded-tr-none' : 'bg-white/10 text-gray-300 rounded-tl-none'}`}>
                                                            {msg.content}
                                                            <div className={`text-[10px] sm text-right mt-1 opacity-50`}>
                                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {privateMessages.length === 0 && (
                                                    <div className="text-center text-gray-500 mt-10 text-sm">Start a conversation with {activeChatUser.name}</div>
                                                )}
                                            </div>

                                            <form onSubmit={sendPrivateMessage} className="p-4 bg-white/5 border-t border-glass-border">
                                                <div className="relative">
                                                    <input
                                                        className="w-full bg-black/50 border border-gray-600 rounded-xl py-3 pl-4 pr-12 text-white focus:outline-none focus:border-teal-500 transition-colors"
                                                        placeholder="Type a message..."
                                                        value={msgInput}
                                                        onChange={e => setMsgInput(e.target.value)}
                                                    />
                                                    <button type="submit" className="absolute right-2 top-2 p-1.5 bg-teal-600 hover:bg-teal-500 rounded-lg text-white transition-colors">
                                                        <Send className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </form>
                                        </>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-gray-500">
                                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4"><Sparkles className="w-10 h-10 opacity-50" /></div>
                                            <p>Select a student to start chatting</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>

                {/* STUDENT DETAIL MODAL */}
                <AnimatePresence>
                    {selectedStudent && (
                        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-8">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="glass-panel w-full max-w-6xl h-[90vh] rounded-2xl overflow-hidden flex flex-col"
                            >
                                <div className="p-6 border-b border-glass-border flex justify-between items-center bg-white/5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-indigo-600 flex items-center justify-center font-bold text-xl">{selectedStudent.full_name[0]}</div>
                                        <div>
                                            <h2 className="text-2xl font-bold">{selectedStudent.full_name}</h2>
                                            <p className="text-gray-400">{selectedStudent.email} • {studentAnalytics?.student?.style || "Unknown Style"}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedStudent(null)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-6 h-6" /></button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Left Column: Stats & Charts */}
                                    <div className="space-y-8">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="glass-panel p-4 rounded-xl border-l-4 border-teal-500">
                                                <div className="text-sm text-gray-400 uppercase">Avg Score</div>
                                                <div className="text-3xl font-bold">{studentAnalytics?.performance?.average_score || 0}%</div>
                                            </div>
                                            <div className="glass-panel p-4 rounded-xl border-l-4 border-purple-500">
                                                <div className="text-sm text-gray-400 uppercase">Engagement</div>
                                                <div className="text-3xl font-bold">{selectedStudent.engagement}%</div>
                                            </div>
                                        </div>

                                        <div className="glass-panel p-6 rounded-xl">
                                            <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-teal-400" /> Engagement History (7 Days)</h3>
                                            <div className="h-48 w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <AreaChart data={studentAnalytics?.history || []}>
                                                        <defs>
                                                            <linearGradient id="colorEng" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.8} />
                                                                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                                                            </linearGradient>
                                                        </defs>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                                        <XAxis dataKey="day" stroke="#666" />
                                                        <YAxis stroke="#666" />
                                                        <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                                                        <Area type="monotone" dataKey="engagement" stroke="#14b8a6" fillOpacity={1} fill="url(#colorEng)" />
                                                    </AreaChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>

                                        <div className="glass-panel p-6 rounded-xl">
                                            <h3 className="font-bold mb-4 flex items-center gap-2"><BrainCircuit className="w-4 h-4 text-purple-400" /> Skills Profile</h3>
                                            <div className="flex gap-4">
                                                <div className="flex-1">
                                                    <h4 className="text-xs font-bold text-emerald-400 uppercase mb-2">Strengths</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {studentAnalytics?.strengths?.map(s => <span key={s} className="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded text-xs">{s}</span>)}
                                                    </div>
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="text-xs font-bold text-red-400 uppercase mb-2">Needs Focus</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {studentAnalytics?.weaknesses?.map(w => <span key={w} className="px-2 py-1 bg-red-500/20 text-red-300 rounded text-xs">{w}</span>)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>


                                        {/* Success Forecast Card */}
                                        <div className="glass-panel p-6 rounded-xl relative overflow-hidden border border-teal-500/20">
                                            <div className="absolute -right-6 -top-6 opacity-10"><TrendingUp className="w-32 h-32 text-teal-500" /></div>
                                            <h3 className="font-bold mb-2 flex items-center gap-2 z-10 relative text-teal-300">
                                                <Sparkles className="w-4 h-4 text-yellow-400" /> AI Success Forecast
                                            </h3>
                                            <div className="flex items-end gap-3 z-10 relative">
                                                <div className="text-5xl font-bold dark:text-white text-slate-900">{studentAnalytics?.prediction?.predicted_grade || "--"}%</div>
                                                <div className="text-sm font-medium px-2 py-1 rounded dark:bg-white/10 bg-teal-100 text-teal-600 dark:text-teal-200 mb-2 border border-teal-500/30">
                                                    {studentAnalytics?.prediction?.trend || "Analyzing..."}
                                                </div>
                                            </div>
                                            <div className="text-sm text-gray-400 mt-4 z-10 relative border-t border-white/5 pt-3">
                                                💡 {studentAnalytics?.prediction?.tip || "Gathering more data..."}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column: Recommendations & Report */}
                                    <div className="flex flex-col gap-6 h-full dark:text-white text-slate-900">

                                        {/* Recommendations Widget */}
                                        <div className="glass-panel p-6 rounded-xl border border-indigo-500/20">
                                            <h3 className="font-bold mb-4 flex items-center gap-2 text-indigo-300"><BookOpen className="w-4 h-4" /> Recommended Actions</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {studentAnalytics?.recommendations?.map((rec, i) => (
                                                    <a key={i} href={rec.url} target="_blank" rel="noreferrer" className="block p-3 dark:bg-black/40 bg-white/50 hover:bg-slate-100 hover:dark:bg-indigo-500/10 rounded-lg border border-white/5 hover:border-indigo-500/30 transition-all group">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <div className="font-bold text-sm dark:text-gray-200 text-slate-800 group-hover:dark:text-white group-hover:text-indigo-900 truncate pr-2">{rec.title}</div>
                                                            <span className="text-[10px] uppercase px-1.5 py-0.5 dark:bg-white/10 bg-slate-200 rounded text-gray-400 font-mono">{rec.type}</span>
                                                        </div>
                                                        <div className="text-xs text-gray-500 group-hover:text-gray-400 line-clamp-2">{rec.desc}</div>
                                                    </a>
                                                ))}
                                                {(!studentAnalytics?.recommendations || studentAnalytics.recommendations.length === 0) && (
                                                    <p className="text-gray-500 text-sm col-span-2 italic">AI is analyzing learning patterns...</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="glass-panel p-6 rounded-xl flex flex-col flex-1 bg-gradient-to-b from-white/5 to-transparent">
                                            <div className="flex justify-between items-center mb-6">
                                                <h3 className="text-xl font-bold flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-indigo-400" /> AI Student Report</h3>
                                                <button
                                                    onClick={handleGenerateReport}
                                                    disabled={isGenerating}
                                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50"
                                                >
                                                    {isGenerating ? "Analyzing..." : "Generate Professional Report ✨"}
                                                </button>
                                            </div>

                                            <div className="flex-1 dark:bg-black/30 bg-slate-100 rounded-xl p-6 overflow-y-auto border border-white/5 font-mono text-sm leading-relaxed dark:text-gray-300 text-slate-700">
                                                {generatedReport ? (
                                                    <div className="prose prose-invert prose-sm max-w-none">
                                                        <ReactMarkdown>
                                                            {typeof generatedReport === 'string' ? generatedReport : "Report format error"}
                                                        </ReactMarkdown>
                                                    </div>
                                                ) : (
                                                    <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                                                        <BrainCircuit className="w-16 h-16 mb-4" />
                                                        <p>Click generate to analyze student performance.</p>
                                                    </div>
                                                )}
                                            </div>
                                            {generatedReport && (
                                                <button className="mt-4 w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-400 flex items-center justify-center gap-2">
                                                    <Download className="w-4 h-4" /> Export as PDF (Coming Soon)
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* HOMEWORK STATS MODAL */}
                <AnimatePresence>
                    {showStatsModal && homeworkStats && (
                        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-8">
                            <div className="glass-panel w-full max-w-4xl p-8 rounded-2xl relative animate-in zoom-in-95">
                                <button onClick={() => setShowStatsModal(false)} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full"><X className="w-6 h-6" /></button>
                                <h2 className="text-2xl font-bold mb-2">{homeworkStats.title} Analysis</h2>
                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="glass-panel p-4 border-l-4 border-teal-500">
                                        <div className="text-gray-400 text-sm">Average Score</div>
                                        <div className="text-3xl font-bold">{homeworkStats.average_score}%</div>
                                    </div>
                                    <div className="glass-panel p-4 border-l-4 border-indigo-500">
                                        <div className="text-gray-400 text-sm">Total Submissions</div>
                                        <div className="text-3xl font-bold">{homeworkStats.total_submissions}</div>
                                    </div>
                                </div>
                                <h3 className="font-bold mb-4">Student Results</h3>
                                <div className="overflow-y-auto max-h-64 rounded-lg dark:bg-black/30 bg-slate-100 border dark:border-white/5 border-gray-200">
                                    <table className="w-full text-left">
                                        <thead className="dark:bg-white/5 bg-slate-200 sticky top-0">
                                            <tr><th className="p-3">Student</th><th className="p-3">Score</th><th className="p-3">Feedback</th></tr>
                                        </thead>
                                        <tbody>
                                            {homeworkStats.student_results.map((r, i) => (
                                                <tr key={i} className="border-b dark:border-white/5 border-gray-200 hover:bg-slate-200 hover:dark:bg-white/5">
                                                    <td className="p-3 font-medium">{r.student_name}</td>
                                                    <td className="p-3">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${r.score >= 50 ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-red-500/20 text-red-600 dark:text-red-400'}`}>{r.score}%</span>
                                                    </td>
                                                    <td className="p-3 dark:text-gray-400 text-gray-500 text-sm truncate max-w-xs">{r.feedback}</td>
                                                </tr>
                                            ))}
                                            {homeworkStats.student_results.length === 0 && <tr><td colSpan="3" className="p-8 text-center text-gray-500">No submissions yet.</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </AnimatePresence>
            </div >

            {/* TEACHER SETTINGS MODAL */}
            {
                showSettings && (
                    <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="glass-panel p-8 rounded-2xl w-full max-w-md animate-in zoom-in-95">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Settings className="text-teal-400" /> Instructor Settings</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                                    <input className="w-full bg-black/5 dark:bg-black/50 border dark:border-gray-700 border-gray-200 rounded-lg p-3 dark:text-white text-slate-900 mt-1"
                                        value={tempName}
                                        onChange={e => setTempName(e.target.value)}
                                        placeholder="Enter full name"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Bio</label>
                                    <textarea className="w-full dark:bg-black/50 bg-white/50 border border-gray-200 dark:border-gray-700 rounded-xl p-3 dark:text-white text-slate-900 mt-1 h-24 resize-none"
                                        value={tempBio}
                                        placeholder="Teacher bio..."
                                        onChange={e => setTempBio(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 mt-8">
                                <button onClick={() => setShowSettings(false)} className="flex-1 py-3 rounded-xl hover:bg-white/5 text-gray-400">Cancel</button>
                                <button onClick={async () => {
                                    try {
                                        const res = await api.put('/teacher/profile', { full_name: tempName, bio: tempBio });
                                        updateUser(res.data);
                                        setShowSettings(false);
                                        alert("Profile Updated! 👨‍🏫");
                                    } catch (e) { alert("Failed to update"); }
                                }} className="flex-1 py-3 bg-teal-600 rounded-xl font-bold text-white hover:bg-teal-500">Save Changes</button>
                            </div>
                        </div>
                    </div>
                )
            }

            <Footer />
        </div >
    );
};

export default TeacherDashboard;
