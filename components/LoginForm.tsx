'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '@/lib/api';

interface LoginFormProps {
  onLogin: (user: string) => void;
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.login(email, password);
      
      if (response.success && response.data) {
        api.setAccessToken(response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        onLogin(response.data.user.email);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid credentials';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setEmail('demo@monout.com');
    setPassword('demo123');
    setError('');
    setLoading(true);

    try {
      const response = await api.login('demo@monout.com', 'demo123');
      
      if (response.success && response.data) {
        api.setAccessToken(response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        onLogin(response.data.user.email);
      }
    } catch (err: unknown) {
      try {
        await api.register('demo@monout.com', 'demo123', 'Demo User');
        const loginResponse = await api.login('demo@monout.com', 'demo123');
        
        if (loginResponse.success && loginResponse.data) {
          api.setAccessToken(loginResponse.data.accessToken);
          localStorage.setItem('refreshToken', loginResponse.data.refreshToken);
          localStorage.setItem('user', JSON.stringify(loginResponse.data.user));
          
          onLogin(loginResponse.data.user.email);
        }
      } catch {
        setError('Demo account not available');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm"
        >
          {error}
        </motion.div>
      )}
      
      <input
        className="w-full px-4 py-3 bg-zinc-900/50 border border-zinc-800 rounded-xl text-white placeholder-gray-500 focus:border-white focus:outline-none transition-all disabled:opacity-50"
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={loading}
      />
      <input
        className="w-full px-4 py-3 bg-zinc-900/50 border border-zinc-800 rounded-xl text-white placeholder-gray-500 focus:border-white focus:outline-none transition-all disabled:opacity-50"
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        disabled={loading}
      />
      
      <button 
        className="w-full py-3 rounded-xl btn-primary font-medium disabled:opacity-50" 
        type="submit"
        disabled={loading}
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>
      
      <button
        onClick={handleDemoLogin}
        type="button"
        disabled={loading}
        className="w-full py-3 rounded-xl bg-zinc-900/50 border border-zinc-800 hover:bg-zinc-800/50 text-white font-medium transition-all disabled:opacity-50"
      >
        Try Demo
      </button>
    </motion.form>
  );
}
