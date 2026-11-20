import { useState, useEffect } from 'react';
import { signInWithCustomToken, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { apiRequest } from '../api/client';
import { requestPushToken } from '../services/push';

export const useAuth = () => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('session');
    if (saved) setSession(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = async (pin) => {
    setError('');
    setLoading(true);
    try {
      const loginRes = await apiRequest('login.php', { pin });
      const tokenRes = await apiRequest('firebase_token.php', {}, pin);
      
      await signInWithCustomToken(auth, tokenRes.token);

      const pushToken = await requestPushToken();
      if (pushToken) {
        await apiRequest('push.php', { action: 'register', token: pushToken }, pin);
      }

      const sessionData = { user: loginRes.user, pin };
      localStorage.setItem('session', JSON.stringify(sessionData));
      setSession(sessionData);
    } catch (err) {
      setError(err.message || 'Hiba a belépés során.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (session?.pin) {
      const pushToken = await requestPushToken();
      if (pushToken) {
        await apiRequest('push.php', { action: 'unregister', token: pushToken }, session.pin).catch(() => {});
      }
    }
    localStorage.removeItem('session');
    await signOut(auth);
    setSession(null);
  };

  return { session, loading, error, login, logout };
};
