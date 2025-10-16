'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';

interface AuthProps {
  onLogin: (user: string) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-2">Monout</h1>
          <p className="text-gray-500">Track your expenses, simply</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          {mode === 'login' ? (
            <LoginForm onLogin={onLogin} />
          ) : (
            <SignupForm onSignup={() => setMode('login')} />
          )}

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            </span>
            <button
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-white hover:underline"
            >
              {mode === 'login' ? 'Sign up' : 'Login'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
