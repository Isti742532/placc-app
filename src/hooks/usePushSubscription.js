import { useState, useEffect, useCallback } from 'react';
import { requestPushToken } from '../services/push';
import { apiRequest } from '../api/client';

export function usePushSubscription(session) {
  const [browserPermission, setBrowserPermission] = useState('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  // Kezdeti állapot betöltése
  useEffect(() => {
    if ('Notification' in window) {
      setBrowserPermission(Notification.permission);
      const savedPref = localStorage.getItem(`push_enabled_${session?.user?.id}`);
      setIsSubscribed(Notification.permission === 'granted' && savedPref !== 'false');
    }
  }, [session?.user?.id]);

  // Ki- és bekapcsoló művelet
  const toggleSubscription = useCallback(async () => {
    if (!session?.pin || loading) return;
    setLoading(true);

    try {
      // KIKAPCSOLÁS, ha jelenleg aktív
      if (isSubscribed) {
        if (!window.confirm('Biztosan kikapcsolod a push értesítéseket ezen az eszközön?')) {
          setLoading(false);
          return;
        }
        await apiRequest('push.php', { action: 'unregister' }, session.pin);
        localStorage.setItem(`push_enabled_${session.user.id}`, 'false');
        setIsSubscribed(false);
        return;
      }

      // BEKAPCSOLÁS, ha jelenleg ki van kapcsolva
      const token = await requestPushToken();
      if ('Notification' in window) {
        setBrowserPermission(Notification.permission);
      }

      if (token) {
        await apiRequest('push.php', { action: 'register', token }, session.pin);
        localStorage.setItem(`push_enabled_${session.user.id}`, 'true');
        setIsSubscribed(true);
      } else if (Notification.permission === 'denied') {
        alert('Az értesítések le vannak tiltva a böngészőben. A címsor melletti lakat ikonra kattintva engedélyezheted.');
      }
    } catch (err) {
      console.error('Push állapotváltási hiba:', err);
      alert('Hiba történt az értesítések beállításakor.');
    } finally {
      setLoading(false);
    }
  }, [session, isSubscribed, loading]);

  // Vizuális státusz a PushBellButton komponensnek
  const status = browserPermission === 'denied' ? 'denied' : isSubscribed ? 'granted' : 'default';

  return { status, loading, subscribe: toggleSubscription };
}
