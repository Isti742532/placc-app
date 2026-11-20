// src/services/push.js
import { getToken, onMessage } from 'firebase/messaging';
import { messaging, VAPID_KEY } from '../config/firebase';

export const requestPushToken = async () => {
  try {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      console.warn('A böngésző nem támogatja a push értesítéseket.');
      return null;
    }
    
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.warn('Az értesítési engedély megtagadva.');
      return null;
    }

    // 1. Kifejezetten beregisztráljuk a Firebase Service Workert
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    
    // 2. Megvárjuk, amíg a Service Worker aktív lesz
    await navigator.serviceWorker.ready;

    // 3. A konkrét regisztráció átadásával kérjük le a tokent
    const token = await getToken(messaging, { 
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration 
    });

    console.log('Sikeres FCM token:', token);
    return token;
  } catch (error) {
    console.error("FCM Token vagy Service Worker hiba:", error);
    return null;
  }
};

export const listenForegroundMessages = (callback) => {
  return onMessage(messaging, (payload) => {
    if (Notification.permission === 'granted') {
      new Notification(payload.notification?.title || 'Új üzenet', {
        body: payload.notification?.body || '',
        icon: '/icon-192.png'
      });
    }
    if (callback) callback(payload);
  });
};
