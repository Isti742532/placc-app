import { useState, useEffect } from 'react';
import { collection, addDoc, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { apiRequest } from '../api/client';

export const useChat = (session) => {
  const [messages, setMessages] = useState([]);
  const [targets, setTargets] = useState({ dolgozok: [], beosztasok: [] });

  // Dolgozók és beosztások lekérése a PHP-tól
    // Dolgozók és csoportok lekérése a frissített GET végpontról
  useEffect(() => {
    if (!session) return;

    apiRequest('dolgozok.php', null, session.pin, 'GET')
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const myId = Number(session.user.id);

        // Saját magunkat kiszűrjük, és levágjuk az esetleges "11, " előtagot
        const otherWorkers = list
          .filter((w) => Number(w.id) !== myId)
          .map((w) => ({
            ...w,
            beosztas: (w.beosztas || '').replace(/^\d+\s*,\s*/, '').trim()
          }));

        const uniqueRoles = [...new Set(otherWorkers.map((w) => w.beosztas).filter(Boolean))];

        setTargets({
          dolgozok: otherWorkers,
          beosztasok: uniqueRoles
        });
      })
      .catch((err) => console.error('Címzettek betöltési hiba:', err));
  }, [session]);


  // Szerveroldalon szűrt valós idejű lekérdezés
  useEffect(() => {
    if (!session) return;

    const myIdTag = `id_${Number(session.user.id)}`;
    const myRoleTag = `role_${session.user.beosztas}`;
    const isAdmin = session.user.beosztas.toLowerCase().trim() === 'admin';

    // Összeállítjuk, milyen címkékkel ellátott üzeneteket láthat a felhasználó
    const myTags = ['all', myIdTag, myRoleTag];
    if (isAdmin && !myTags.includes('role_admin')) {
      myTags.push('role_admin');
    }

    const q = query(
      collection(db, 'uzenetek'),
      where('audience', 'array-contains-any', myTags),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    
    return onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setMessages(list);
    }, (error) => {
      console.error("Firestore lekérdezési hiba (ellenőrizd az indexet!):", error);
    });
  }, [session]);

  const sendMessage = async (text, target = { mode: 'all', values: [], label: 'Mindenkinek' }) => {
    if (!text.trim() || !session) return;

    const senderId = Number(session.user.id);
    const senderTag = `id_${senderId}`;

    // Audience (célközönség) tömb felépítése a Firestore szabályokhoz
    let audience = [senderTag];

    if (target.mode === 'all') {
      audience = ['all'];
    } else if (target.mode === 'admin') {
      audience.push('role_admin');
    } else if (target.mode === 'ids') {
      target.values.forEach((id) => audience.push(`id_${Number(id)}`));
    } else if (target.mode === 'beosztas') {
      target.values.forEach((role) => audience.push(`role_${role}`));
    }

    // Duplikációk eltávolítása
    audience = [...new Set(audience)];

    // 1. Mentés Firestore-ba az audience tömbbel
    await addDoc(collection(db, 'uzenetek'), {
      text: text.trim(),
      senderId: senderId,
      senderName: session.user.nev,
      targetMode: target.mode,
      targetValues: target.values,
      targetLabel: target.label,
      audience: audience,
      createdAt: Date.now()
    });

    // 2. Push értesítés küldése a PHP-n keresztül
    await apiRequest('push.php', {
      action: 'send',
      mode: target.mode,
      values: target.values,
      title: `${session.user.nev} (${target.label})`,
      body: text.trim(),
      url: '/'
    }, session.pin);
  };

  return { messages, targets, sendMessage };
};
