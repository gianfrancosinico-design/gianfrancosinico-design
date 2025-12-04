import React, { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import UserPanel from './components/UserPanel';
import AdminPanel from './components/AdminPanel';
import { User, UserRole } from './types';
import { initializeStorage } from './services/storageService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check for existing session (simplified for demo)
    const storedUser = localStorage.getItem('wecare_current_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('wecare_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('wecare_current_user');
  };

  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="font-sans text-gray-900">
      {currentUser.role === UserRole.ADMIN ? (
        <AdminPanel currentUser={currentUser} onLogout={handleLogout} />
      ) : (
        <UserPanel currentUser={currentUser} onLogout={handleLogout} />
      )}
    </div>
  );
};

export default App;
