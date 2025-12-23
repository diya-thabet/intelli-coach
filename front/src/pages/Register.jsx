import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Lock, BookOpen, GraduationCap, ArrowRight, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        password: '',
        role: 'student',
        learning_style: 'Visual',
        education_level: 'High School'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await register(formData.email, formData.password, formData.full_name, formData.role, formData.learning_style, formData.education_level);
            // Register successful, AuthService usually handles token storage
            // But for new logic, we might need to handle "Pending" state if auto-login happens
            // Assuming useAuth.register also logs in or redirects
            navigate('/dashboard');
        } catch (error) {
            alert("Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen w-full bg-void flex items-center justify-center p-4 overflow-hidden relative">
            {/* Background Effects */}
            <div className="absolute top-[-50%] left-[-20%] w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-[100px]" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl grid md:grid-cols-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl z-10"
            >
                {/* Left Side: Visual */}
                <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-primary/30 to-black/50 relative">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-4">Join IntelliCoach</h1>
                        <p className="text-gray-300">Unlock your potential with an AI-powered adaptive learning journey.</p>
                    </div>
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 text-white/80">
                            <div className="p-3 bg-white/10 rounded-xl"><BookOpen className="w-6 h-6 text-teal-400" /></div>
                            <div>
                                <h3 className="font-bold">Adaptive Learning</h3>
                                <p className="text-xs text-gray-400">Content that matches your style.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-white/80">
                            <div className="p-3 bg-white/10 rounded-xl"><GraduationCap className="w-6 h-6 text-purple-400" /></div>
                            <div>
                                <h3 className="font-bold">Smart Assessment</h3>
                                <p className="text-xs text-gray-400">Real-time feedback & grading.</p>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500">© 2025 IntelliCoach Inc.</p>
                </div>

                {/* Right Side: Form */}
                <div className="p-8 md:p-12 flex flex-col justify-center">
                    <h2 className="text-2xl font-bold text-white mb-6">Create Account</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input required type="text" placeholder="John Doe"
                                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input required type="email" placeholder="student@example.com"
                                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input required type="password" placeholder="••••••••"
                                    className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Role</label>
                                <select className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white outline-none"
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Style</label>
                                <select className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white outline-none"
                                    onChange={e => setFormData({ ...formData, learning_style: e.target.value })}
                                >
                                    <option value="Visual">Visual 👁️</option>
                                    <option value="Auditory">Auditory 👂</option>
                                    <option value="Kinesthetic">Kinesthetic 🖐️</option>
                                    <option value="Reading/Writing">Reading 📖</option>
                                </select>
                            </div>
                        </div>

                        <button disabled={loading} type="submit" className="w-full bg-primary hover:bg-primary/80 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all mt-4">
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Get Started <ArrowRight className="w-5 h-5" /></>}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-400">
                        Already have an account? <Link to="/login" className="text-primary hover:text-white font-bold transition-colors">Sign In</Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
