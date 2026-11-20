const ver = '13.2.0';
const host = 'www.gstatic.com';
const path = 'firebasejs';

importScripts('https://' + host + '/' + path + '/' + ver + '/firebase-app-compat.js');
importScripts('https://' + host + '/' + path + '/' + ver + '/firebase-messaging-compat.js');


firebase.initializeApp({
  apiKey: "AIzaSyCQGHcheAZPVGGibOUAog9GPZq_FmC_u9E",
  authDomain: "push-center-d5ef5.firebaseapp.com",
  projectId: "push-center-d5ef5",
  storageBucket: "push-center-d5ef5.firebasestorage.app",
  messagingSenderId: "432420731307",
  appId: "1:432420731307:web:0269e15cc8c27d6fe17aee",
  measurementId: "G-DX8VZ4VYKS"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon-192.png',
    data: { url: payload.data?.link || '/' }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
