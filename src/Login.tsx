import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import toast from 'react-hot-toast';
import { LogIn, Sparkles, Lock, Mail } from 'lucide-react';
import './pos-theme.css'; // Make sure the theme is loaded here as well

export default function Login() {
    const [email, setEmail] = useState('test@example.com');
    const [password, setPassword] = useState('password123');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const response = await api.post('/login', { email, password });
            localStorage.setItem('pos_token', response.data.token);
            navigate('/app');
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Invalid credentials';
            setError(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="pos-app items-center justify-center relative">
            {/* Background decorative elements */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600 rounded-full opacity-10 blur-3xl mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full opacity-10 blur-3xl mix-blend-screen pointer-events-none" />

            <div className="w-full max-w-md animate-slide-up relative z-10 p-4">
                <div className="glass-panel rounded-3xl p-8 shadow-2xl backdrop-blur-xl border-t border-[rgba(255,255,255,0.15)]">
                    
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 mb-4 animate-pop">
                            <Sparkles size={32} />
                        </div>
                        <h2 className="pos-title text-3xl">SaaS POS</h2>
                        <p className="text-[var(--pos-text-muted)] mt-2">Enter your credentials to continue</p>
                    </div>
                    
                    {error && (
                        <div className="mb-6 p-4 bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.2)] text-[var(--pos-danger)] rounded-xl text-sm flex items-center justify-center animate-pop">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-1 group">
                            <label className="text-sm font-medium text-[var(--pos-text-muted)] ml-1 group-focus-within:text-[var(--pos-accent)] transition-colors">Email Address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--pos-text-muted)] group-focus-within:text-[var(--pos-accent)] transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)} 
                                    className="w-full pl-11 pr-4 py-3 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-xl focus:ring-2 focus:ring-[var(--pos-accent)] focus:border-transparent focus:bg-[rgba(0,0,0,0.4)] text-white placeholder-[rgba(255,255,255,0.2)] transition-all outline-none" 
                                    placeholder="Enter your email"
                                    required 
                                />
                            </div>
                        </div>

                        <div className="space-y-1 group">
                            <label className="text-sm font-medium text-[var(--pos-text-muted)] ml-1 group-focus-within:text-[var(--pos-accent)] transition-colors">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--pos-text-muted)] group-focus-within:text-[var(--pos-accent)] transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input 
                                    type="password" 
                                    value={password} 
                                    onChange={e => setPassword(e.target.value)} 
                                    className="w-full pl-11 pr-4 py-3 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-xl focus:ring-2 focus:ring-[var(--pos-accent)] focus:border-transparent focus:bg-[rgba(0,0,0,0.4)] text-white placeholder-[rgba(255,255,255,0.2)] transition-all outline-none" 
                                    placeholder="Enter your password"
                                    required 
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full mt-8 py-3.5 bg-gradient-to-r from-[var(--pos-accent)] to-[var(--pos-accent-hover)] hover:shadow-[0_0_20px_var(--pos-accent-glow)] text-white rounded-xl font-bold text-lg flex justify-center items-center gap-2 transition-all duration-300 transform active:scale-95 disabled:opacity-70 disabled:active:scale-100"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <LogIn size={20} /> Sign In
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
