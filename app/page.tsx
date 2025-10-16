'use client';

import { useState, useEffect } from 'react';
import Auth from '../components/Auth';
import Dashboard from '../components/Dashboard';

export default function Home() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [route, setRoute] = useState<'auth' | 'dashboard'>('auth');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('currentUser');
      setCurrentUser(user);
      setRoute(user ? 'dashboard' : 'auth');
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (currentUser) {
        localStorage.setItem('currentUser', currentUser);
        setRoute('dashboard');
      } else {
        localStorage.removeItem('currentUser');
        setRoute('auth');
      }
    }
  }, [currentUser]);

  return (
    <div className="min-h-screen">
      {route === 'auth' && <Auth onLogin={(user: string) => setCurrentUser(user)} />}
      {route === 'dashboard' && currentUser && (
        <Dashboard user={currentUser} onLogout={() => setCurrentUser(null)} />
      )}
    </div>
  );
}

