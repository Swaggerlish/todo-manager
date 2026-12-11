import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());

  useEffect(() => {
    const handleSessionExpired = () => setUser(null);
    window.addEventListener('todo-manager:session-expired', handleSessionExpired);
    return () =>
      window.removeEventListener('todo-manager:session-expired', handleSessionExpired);
  }, []);

  const signIn = async (credentials) => {
    const sessionUser = await authService.signIn(credentials);
    setUser(sessionUser);
    return sessionUser;
  };

  const signUp = async (payload) => {
    const sessionUser = await authService.signUp(payload);
    setUser(sessionUser);
    return sessionUser;
  };

  const signInWithGitHubCode = async (code) => {
    const sessionUser = await authService.signInWithGitHubCode(code);
    setUser(sessionUser);
    return sessionUser;
  };

  const requestPasswordReset = (email) => authService.requestPasswordReset(email);

  const confirmPasswordReset = (payload) => authService.confirmPasswordReset(payload);

  const signOut = async () => {
    try {
      await authService.signOut();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signIn,
        signUp,
        signInWithGitHubCode,
        requestPasswordReset,
        confirmPasswordReset,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
