// src/hooks/useChat.js
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { apiRequest } from '../api/client';
import { parseWorkerRole } from '../utils/workerUtils';

export const useChat = (session) => {
  const [allWorkers, setAllWorkers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  const myId = Number(session?.user?.id);

  // 1. Összes dolgozó betöltése a címzettválasztóhoz és a jogosultságokhoz
  useEffect(() => {
    if (!session) return;

    apiRequest('dolgozok.php', null, session.pin, 'GET')
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const enriched = list.map((w) => ({
          ...w,
          id: Number(w.id),
          roleInfo: parseWorkerRole(w),
        }));
        setAllWorkers(enriched);
      })
      .catch((err) => console.error('Dolgozók betöltési hiba:', err));
  }, [session]);

  // 2. Strukturált címzettlista felépítése (Pékek összesen + 2 csapat külön + többi részleg + egyéni)
  const targets = useMemo(() => {
    const others = allWorkers.filter((w) => w.id !== myId);

    const groups = [];
    const hasBakers = others.some((w) => w.roleInfo.isBaker);
    const hasSimko = others.some((w) => w.roleInfo.teamCode === '11');
    const hasMiko = others.some((w) => w.roleInfo.teamCode === '12');
    const hasRaktar = others.some((w) => w.roleInfo.isRaktaros);
    const hasFutar = others.some((w) => w.roleInfo.isFutar);
    const hasIroda = others.some((w) => w.roleInfo.isIroda);

    if (hasBakers) groups.push({ key: 'bakers_all', label: '🥖 Összes pék' });
    if (hasSimko) groups.push({ key: 'team_11', label: '🥖 Pék: Simkó csapat' });
    if (hasMiko) groups.push({ key: 'team_12', label: '🥖 Pék: Mikó csapat' });
    if (hasRaktar) groups.push({ key: 'raktar', label: '📦 Raktárosok' });
    if (hasFutar) groups.push({ key: 'futar', label: '🚚 Futárok' });
    if (hasIroda) groups.push({ key: 'iroda', label: '💼 Iroda' });

    return {
      groups,
      dolgozok: others.map((w) => ({
        id: w.id,
        nev: w.nev,
        beosztas: w.roleInfo.isBaker ? 'Pék' : w.roleInfo.displayRole,
      })),
    };
  }, [allWorkers, myId]);

  // Segédfüggvény: Kiszámolja a szobában érintett összes dolgozó ID-ját
  const resolveRecipientIds = useCallback(
    (target) => {
      const ids = new Set([myId]);

      allWorkers.forEach((w) => {
        const r = w.roleInfo;
        if (target.mode === 'all') {
          ids.add(w.id);
        } else if (target.mode === 'admin' && r.isAdmin) {
          ids.add(w.id);
        } else if (target.mode === 'ids' && target.values.includes(w.id)) {
          ids.add(w.id);
        } else if (target.mode === 'group') {
          const gKey = target.values[0];
          if (gKey === 'bakers_all' && r.isBaker) ids.add(w.id);
          if (gKey === 'team_11' && r.teamCode === '11') ids.add(w.id);
          if (gKey === 'team_12' && r.teamCode === '12') ids.add(w.id);
          if (gKey === 'raktar' && r.isRaktaros) ids.add(w.id);
          if (gKey === 'futar' && r.isFutar) ids.add(w.id);
          if (gKey === 'iroda' && r.isIroda) ids.add(w.id);
        }
      });

      return Array.from(ids);
    },
    [allWorkers, myId]
  );

  // 3. Saját szobák valós idejű figyelése (csak ahol benne vagyunk a memberIds tömbben)
  useEffect(() => {
    if (!session || !myId) return;

    const q = query(
      collection(db, 'chat_szobak'),
      where('memberIds', 'array-contains', myId),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        setRooms(list);
        setLoadingRooms(false);
      },
      (error) => {
        console.error('Firestore szoba lekérdezési hiba (ellenőrizd az indexet!):', error);
        setLoadingRooms(false);
      }
    );

    return () => unsubscribe();
  }, [session, myId]);

  // Ha az aktív szobát időközben bezárta/törölte a nyitója, lépjünk vissza a listára
  useEffect(() => {
    if (activeRoomId && !loadingRooms && !rooms.some((r) => r.id === activeRoomId)) {
      setActiveRoomId(null);
      setMessages([]);
    }
  }, [rooms, activeRoomId, loadingRooms]);

  // 4. Kiválasztott szoba üzeneteinek figyelése + olvasottnak jelölés
  useEffect(() => {
    if (!activeRoomId || !myId) {
      setMessages([]);
      return;
    }

    // Megjelöljük olvasottnak a szobát a saját ID-nkkal
    const roomRef = doc(db, 'chat_szobak', activeRoomId);
    updateDoc(roomRef, {
      readBy: arrayUnion(myId),
    }).catch(() => { });

    const msgsQuery = query(
      collection(db, 'chat_szobak', activeRoomId, 'uzenetek'),
      orderBy('createdAt', 'asc'),
      limit(200)
    );

    const unsubscribe = onSnapshot(msgsQuery, (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      setMessages(list);

      // Ha nyitva van a szoba és új üzenet érkezik, tartsuk olvasott státuszban
      updateDoc(roomRef, {
        readBy: arrayUnion(myId),
      }).catch(() => { });
    });

    return () => unsubscribe();
  }, [activeRoomId, myId]);

  // Olvasatlan szobák száma (a navigációs fül piros jelvényéhez!)
  const unreadCount = useMemo(() => {
    return rooms.filter((r) => {
      if (r.id === activeRoomId) return false;
      const readList = Array.isArray(r.readBy) ? r.readBy : [];
      return !readList.includes(myId);
    }).length;
  }, [rooms, activeRoomId, myId]);

  // 5. Új szoba létrehozása az első üzenettel
  const createRoom = async (text, target) => {
    if (!text.trim() || !session) return;

    const cleanText = text.trim();
    const memberIds = resolveRecipientIds(target);
    const now = Date.now();

    const newRoomRef = await addDoc(collection(db, 'chat_szobak'), {
      title: `${session.user.nev} → ${target.label}`,
      targetLabel: target.label,
      createdById: myId,
      createdByName: session.user.nev,
      memberIds,
      readBy: [myId],
      lastMessage: cleanText,
      lastSenderName: session.user.nev,
      createdAt: now,
      updatedAt: now,
    });

    await addDoc(collection(db, 'chat_szobak', newRoomRef.id, 'uzenetek'), {
      text: cleanText,
      senderId: myId,
      senderName: session.user.nev,
      createdAt: now,
    });

    // Push értesítés csak a többi érintettnek
    const pushTargetIds = memberIds.filter((id) => id !== myId);
    if (pushTargetIds.length > 0) {
      await apiRequest(
        'push.php',
        {
          action: 'send',
          mode: 'ids',
          values: pushTargetIds,
          title: `Új téma: ${session.user.nev} (${target.label})`,
          body: cleanText,
          url: '/',
        },
        session.pin
      ).catch((err) => console.warn('Push küldési hiba:', err));
    }

    setActiveRoomId(newRoomRef.id);
  };

  // 6. Válasz küldése meglévő szobába
  const sendReply = async (text) => {
    if (!text.trim() || !activeRoomId || !session) return;

    const cleanText = text.trim();
    const now = Date.now();
    const currentRoom = rooms.find((r) => r.id === activeRoomId);

    await addDoc(collection(db, 'chat_szobak', activeRoomId, 'uzenetek'), {
      text: cleanText,
      senderId: myId,
      senderName: session.user.nev,
      createdAt: now,
    });

    await updateDoc(doc(db, 'chat_szobak', activeRoomId), {
      lastMessage: cleanText,
      lastSenderName: session.user.nev,
      readBy: [myId], // Csak a küldő olvasta még az új választ
      updatedAt: now,
    });

    // Push értesítés a szoba többi tagjának
    if (currentRoom?.memberIds) {
      const pushTargetIds = currentRoom.memberIds.filter((id) => Number(id) !== myId);
      if (pushTargetIds.length > 0) {
        await apiRequest(
          'push.php',
          {
            action: 'send',
            mode: 'ids',
            values: pushTargetIds,
            title: `${session.user.nev} (${currentRoom.targetLabel})`,
            body: cleanText,
            url: '/',
          },
          session.pin
        ).catch((err) => console.warn('Push küldési hiba:', err));
      }
    }
  };

  // 7. Szoba lezárása és végleges törlése (csak a szoba nyitójának!)
  const closeAndDeleteRoom = async (roomId) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room || Number(room.createdById) !== myId) return;

    if (!window.confirm('Biztosan lezárod és törlöd ezt a beszélgetést? Minden üzenet törlődik.')) {
      return;
    }

    try {
      // Először töröljük az algyűjtemény üzeneteit
      const msgsSnap = await getDocs(collection(db, 'chat_szobak', roomId, 'uzenetek'));
      await Promise.all(msgsSnap.docs.map((d) => deleteDoc(d.ref)));

      // Majd töröljük magát a szobát
      await deleteDoc(doc(db, 'chat_szobak', roomId));

      if (activeRoomId === roomId) {
        setActiveRoomId(null);
      }
    } catch (err) {
      console.error('Szoba törlési hiba:', err);
      alert('Nem sikerült törölni a szobát.');
    }
  };

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) || null,
    [rooms, activeRoomId]
  );

  return {
    rooms,
    activeRoom,
    activeRoomId,
    setActiveRoomId,
    messages,
    targets,
    unreadCount,
    loadingRooms,
    createRoom,
    sendReply,
    closeAndDeleteRoom,
  };
};
