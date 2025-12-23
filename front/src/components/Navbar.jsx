import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrainCircuit, LogOut, User, Menu, Timer, Play, Pause, RotateCcw, Settings, X, Coffee, Utensils, CheckCircle, Sun, Moon } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);

    // --- POMODORO STATE ---
    const [timerEnabled, setTimerEnabled] = useState(false);
    const [timerActive, setTimerActive] = useState(false);
    const [mode, setMode] = useState('study'); // 'study' or 'rest'
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [studyDuration, setStudyDuration] = useState(25);
    const [restDuration, setRestDuration] = useState(5);

    // Modals
    const [showTimerSettings, setShowTimerSettings] = useState(false);
    const [showTimerComplete, setShowTimerComplete] = useState(false);

    // Helper to format MM:SS
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Timer Logic
    useEffect(() => {
        let interval = null;
        if (timerActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && timerActive) {
            // Timer Finished
            setTimerActive(false);
            setShowTimerComplete(true);
            // Optional: Play sound here
        }
        return () => clearInterval(interval);
    }, [timerActive, timeLeft]);

    const toggleTimer = () => setTimerActive(!timerActive);

    const resetTimer = () => {
        setTimerActive(false);
        setTimeLeft((mode === 'study' ? studyDuration : restDuration) * 60);
    };

    const handleModeSwitch = (newMode) => {
        setMode(newMode);
        setTimerActive(false);
        setTimeLeft((newMode === 'study' ? studyDuration : restDuration) * 60);
        setShowTimerComplete(false);
    };

    const handleSaveSettings = (e) => {
        e.preventDefault();
        setTimerActive(false);
        // Update current timer immediately if matches mode
        if (mode === 'study') setTimeLeft(studyDuration * 60);
        else setTimeLeft(restDuration * 60);
        setShowTimerSettings(false);
    };

    return (
        <>
            <nav className="h-16 glass-panel border-b border-glass-border flex items-center justify-between px-6 z-50 sticky top-0 bg-void/80 backdrop-blur-md transition-colors">
                {/* --- Left Section (Logo) --- */}
                <div className="flex items-center gap-3">


                    <div className="p-2 bg-primary/20 rounded-lg">
                        <BrainCircuit className="text-primary w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold text-xl tracking-wider dark:text-white text-slate-900 hidden sm:block leading-none">
                            IntelliCoach
                        </span>
                        <div className="flex items-center gap-1 mt-0.5">
                            <span className="text-[10px] text-primary font-bold px-1.5 py-0.5 bg-primary/10 rounded-full border border-primary/20 uppercase tracking-widest">
                                v2.0 Tun
                            </span>
                            <span className="text-xs grayscale hover:grayscale-0 transition-all cursor-pointer" title="Made with ❤️ in Tunisia">🇹🇳</span>
                        </div>
                    </div>
                </div>

                {/* --- Right Section --- */}
                <div className="flex items-center gap-4">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-yellow-500 dark:text-blue-400"
                        title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>

                    {/* --- POMODORO WIDGET (Student Only) --- */}
                    {user?.role === 'student' && (
                        <div className="mr-2">
                            {!timerEnabled ? (
                                <button
                                    onClick={() => setTimerEnabled(true)}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-sm text-gray-300 transition-all"
                                >
                                    <Timer className="w-4 h-4" />
                                    <span className="hidden sm:inline">Focus Timer</span>
                                </button>
                            ) : (
                                <div className="flex items-center gap-2 p-1 pl-3 bg-black/40 border border-indigo-500/30 rounded-full animate-in fade-in">
                                    <div className={`w-2 h-2 rounded-full ${timerActive ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                                    <span className={`font-mono font-bold ${mode === 'rest' ? 'text-green-400' : 'text-indigo-400'}`}>
                                        {formatTime(timeLeft)}
                                    </span>

                                    <div className="flex items-center gap-1 ml-2 border-l border-white/10 pl-2">
                                        <button onClick={toggleTimer} className="p-1.5 hover:bg-white/10 rounded-full text-white">
                                            {timerActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                                        </button>
                                        <button onClick={resetTimer} className="p-1.5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white">
                                            <RotateCcw className="w-3 h-3" />
                                        </button>
                                        <button onClick={() => setShowTimerSettings(true)} className="p-1.5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white">
                                            <Settings className="w-3 h-3" />
                                        </button>
                                        <button onClick={() => setTimerEnabled(false)} className="p-1.5 hover:bg-red-500/20 rounded-full text-gray-500 hover:text-red-400">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {user && (
                        <div className="relative">
                            <div className="flex items-center gap-3 cursor-pointer p-1 hover:bg-white/5 rounded-full pr-2 transition-all" onClick={() => setShowProfileMenu(!showProfileMenu)}>
                                <div className="text-right hidden sm:block">
                                    <div className="text-sm font-bold text-white dark:text-gray-200">{user.full_name}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user.role}</div>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center border-2 border-white/10">
                                    <span className="font-bold text-lg text-white">{user.full_name[0]}</span>
                                </div>
                            </div>

                            {showProfileMenu && (
                                <div className="absolute top-14 right-0 w-48 glass-panel border border-glass-border rounded-xl shadow-2xl py-2 animate-in fade-in slide-in-from-top-2">
                                    <div className="px-4 py-2 border-b border-white/5 mb-2">
                                        <p className="text-sm font-bold text-white">My Profile</p>
                                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                    </div>
                                    <button onClick={() => { setShowProfileMenu(false); setShowProfileModal(true); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/10 flex items-center gap-2">
                                        <User className="w-4 h-4" /> Account Settings
                                    </button>
                                    <div className="h-px bg-white/5 my-2"></div>
                                    <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2">
                                        <LogOut className="w-4 h-4" /> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </nav>

            {/* --- MODALS --- */}

            {/* 1. Timer Settings Modal */}
            {showTimerSettings && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="glass-panel p-6 rounded-2xl w-full max-w-sm relative animate-in zoom-in-95 border-primary/30">
                        <button onClick={() => setShowTimerSettings(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>

                        <div className="text-center mb-6">
                            <div className="w-16 h-16 mx-auto bg-indigo-500/20 rounded-full flex items-center justify-center mb-3">
                                <Utensils className="w-8 h-8 text-indigo-400" />
                            </div>
                            <h2 className="text-xl font-bold dark:text-white text-gray-900">Configure Timer</h2>
                            <p className="text-gray-400 text-sm">Set your cooking parameters</p>
                        </div>

                        <form onSubmit={handleSaveSettings} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Study Duration (min)</label>
                                <input type="number" min="1" max="60" value={studyDuration} onChange={e => setStudyDuration(parseInt(e.target.value))}
                                    className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-primary outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Rest Duration (min)</label>
                                <input type="number" min="1" max="30" value={restDuration} onChange={e => setRestDuration(parseInt(e.target.value))}
                                    className="w-full bg-black/50 border border-gray-700 rounded-lg p-3 text-white focus:border-green-500 outline-none" />
                            </div>
                            <button className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-white shadow-lg hover:scale-[1.02] transition-transform">
                                Let's Start Cooking 🍳
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* 2. Timer Complete Popup */}
            {showTimerComplete && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="glass-panel p-8 rounded-2xl w-full max-w-sm relative animate-in zoom-in-95 text-center border-green-500/30">
                        <div className="w-20 h-20 mx-auto bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                            {mode === 'study' ? <CheckCircle className="w-10 h-10 text-green-400" /> : <Coffee className="w-10 h-10 text-orange-400" />}
                        </div>

                        <h2 className="text-2xl font-bold mb-2 dark:text-white text-gray-900">
                            {mode === 'study' ? "Session Complete!" : "Break Over!"}
                        </h2>
                        <p className="text-gray-400 mb-8">
                            {mode === 'study' ? "Great focus. Time to recharge your batteries." : "Hope you're refreshed. Ready to cook again?"}
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => handleModeSwitch('study')} className="py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-white">
                                Start Study 🧠
                            </button>
                            <button onClick={() => handleModeSwitch('rest')} className="py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-white">
                                Take Break ☕
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Profile Modal (Existing) */}
            {showProfileModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="glass-panel border border-white/10 p-6 rounded-2xl w-full max-w-md relative animate-in zoom-in-95">
                        <button onClick={() => setShowProfileModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><LogOut className="w-5 h-5" /></button>
                        <h2 className="text-2xl font-bold mb-6 text-center dark:text-white text-gray-900">Your Profile</h2>

                        <div className="flex flex-col items-center mb-6">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-500 to-indigo-600 flex items-center justify-center mb-4 text-3xl font-bold shadow-xl text-white">
                                {user?.full_name[0]}
                            </div>
                            <h3 className="text-xl font-bold dark:text-white text-gray-900">{user?.full_name}</h3>
                            <p className="text-gray-400">{user?.email}</p>
                            <span className="mt-2 text-xs bg-primary/10 text-primary px-2 py-1 rounded-full uppercase tracking-wider font-bold">{user?.role}</span>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                <label className="text-xs text-gray-500 uppercase font-bold block mb-1">Learning Style</label>
                                <div className="text-white font-medium">{user?.learning_style || "Not Set"}</div>
                            </div>
                            <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                <label className="text-xs text-gray-500 uppercase font-bold block mb-1">Education Level</label>
                                <div className="text-white font-medium">{user?.education_level || "Not Set"}</div>
                            </div>
                        </div>

                        <button onClick={() => setShowProfileModal(false)} className="w-full mt-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-medium transition-colors text-white">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
