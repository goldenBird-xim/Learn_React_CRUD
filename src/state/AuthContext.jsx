import { createContext, useContext, useMemo, useState } from 'react';//react hooks for context and state management
import { demoPassword, demoUsers, permissionsByRole } from '../data/demoData.js';//demo data for authentication and permissions assigned by role

const AuthContext = createContext(null);
const SESSION_KEY = 'fieldnote-demo-session';

function readSession() {// reads the saved session from localStorage and returns the corresponding user if found
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    if (!saved) return null;
    const session = JSON.parse(saved);
    return demoUsers.find((user) => user.id === session?.userId) ?? null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);// initialize user state from saved session if available

  function login(email, password) {
    const match = demoUsers.find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());
    if (!match || password !== demoPassword) {
      return { ok: false, message: 'That email and password do not match a demo account.' };
    }
    setUser(match);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: match.id }));
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  const value = useMemo(() => ({
    user,
    login,
    logout,
    permissions: user ? permissionsByRole[user.role] : permissionsByRole.viewer,
  }), [user]);
  //it saves the current user session and provides authentication context to the app

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;// provides authentication context to the app
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}

