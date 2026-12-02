import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setApiToken } from '../services/api.js';
import { connectSocket, disconnectSocket } from '../services/socket.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  const establishSession = useCallback((nextUser, nextToken) => {
    setApiToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    const sock = connectSocket(nextToken);
    setSocket(sock);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local state regardless
    }
    setApiToken(null);
    setToken(null);
    setUser(null);
    disconnectSocket();
    setSocket(null);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/auth/session');
        const { user: u, token: t } = res.data?.data || {};
        if (active && u && t) {
          establishSession(u, t);
        }
      } catch {
        // Unauthenticated
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
      disconnectSocket();
    };
  }, [establishSession]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user: u, token: t } = res.data.data;
      establishSession(u, t);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', payload);
      const { user: u, token: t } = res.data.data;
      establishSession(u, t);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const bootstrapAdmin = async (payload) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/bootstrap-admin', payload);
      const { user: u, token: t } = res.data.data;
      establishSession(u, t);
      return u;
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!token) return null;
    const res = await api.get('/auth/me');
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const updateUserState = (nextUser) => {
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        socket,
        loading,
        initializing,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        bootstrapAdmin,
        logout,
        refreshProfile,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
