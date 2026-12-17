// src/views/ChatView.jsx
import React, { useState } from 'react';
import { useChat } from '../hooks/useChat';
import ChatHeader from '../components/ChatHeader';
import TargetSelector from '../components/TargetSelector';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import { ArrowLeft, Trash2, MessageSquarePlus, Users, MessageCircle } from 'lucide-react';

// Külső belépési pont: eldönti, hogy kapott-e kész chatState-et, vagy sajátot indít
export default function ChatView(props) {
  if (props.chatState) {
    return <ChatContent {...props} chatState={props.chatState} />;
  }
  return <StandaloneChatWrapper {...props} />;
}

function StandaloneChatWrapper(props) {
  const chatState = useChat(props.session);
  return <ChatContent {...props} chatState={chatState} />;
}

// Maga a felület már egyáltalán nem hív useChat-et, csak megjelenít!
function ChatContent({ session, onLogout, embedded = false, chatState }) {
  const [selectedTarget, setSelectedTarget] = useState({
    mode: 'group',
    values: ['bakers_all'],
    label: 'Összes pék',
  });

  const {
    rooms,
    activeRoom,
    setActiveRoomId,
    messages,
    targets,
    loadingRooms,
    createRoom,
    sendReply,
    closeAndDeleteRoom,
  } = chatState;

  const myId = Number(session?.user?.id);

  // 1. NÉZET: AKTÍV SZOBA (BESZÉLGETÉS)
  if (activeRoom) {
    const isCreator = Number(activeRoom.createdById) === myId;

    return (
      <div className={`flex flex-col bg-slate-50 ${embedded ? 'min-h-0 flex-1' : 'h-screen'}`}>
        {!embedded && <ChatHeader user={session.user} onLogout={onLogout} />}

        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-3 shadow-2xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveRoomId(null)}
              className="rounded-xl border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
              title="Vissza a szobákhoz"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-gray-900">
                {activeRoom.title}
              </h3>
              <p className="flex items-center gap-1 text-[11px] text-gray-500">
                <Users size={12} />
                <span>{activeRoom.memberIds?.length || 0} érintett a szobában</span>
              </p>
            </div>
          </div>

          {isCreator && (
            <button
              type="button"
              onClick={() => closeAndDeleteRoom(activeRoom.id)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
            >
              <Trash2 size={14} />
              <span>Lezárás / Törlés</span>
            </button>
          )}
        </div>

        <MessageList messages={messages} currentUserId={myId} />
        <MessageInput onSend={sendReply} />
      </div>
    );
  }

  // 2. NÉZET: SZOBA LISTA + ÚJ TÉMA INDÍTÁSA
  return (
    <div className={`flex flex-col bg-slate-50 ${embedded ? 'min-h-0 flex-1' : 'h-screen'}`}>
      {!embedded && <ChatHeader user={session.user} onLogout={onLogout} />}

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-3xl space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Aktív beszélgetések ({rooms.length})
            </h2>
          </div>

          {loadingRooms ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
              <MessageCircle size={32} className="mx-auto mb-2 text-gray-300" />
              <p className="text-sm font-medium text-gray-500">
                Jelenleg nincs nyitott beszélgetőszoba.
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Válassz címzettet lent, és indíts egy új témát!
              </p>
            </div>
          ) : (
            rooms.map((room) => {
              const isUnread = !(Array.isArray(room.readBy) && room.readBy.includes(myId));
              const isCreator = Number(room.createdById) === myId;
              const timeStr = room.updatedAt
                ? new Date(room.updatedAt).toLocaleTimeString('hu-HU', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
                : '';

              return (
                <div
                  key={room.id}
                  onClick={() => setActiveRoomId(room.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${isUnread
                      ? 'border-blue-300 bg-blue-50/60 shadow-xs'
                      : 'border-gray-200 bg-white hover:border-blue-200 hover:bg-slate-50'
                    }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {isUnread && (
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                      )}
                      <p className="truncate text-sm font-bold text-gray-900">
                        {room.title}
                      </p>
                    </div>
                    <p
                      className={`mt-1 truncate text-xs ${isUnread ? 'font-semibold text-gray-800' : 'text-gray-500'
                        }`}
                    >
                      <span className="font-medium">{room.lastSenderName}: </span>
                      {room.lastMessage}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[11px] font-medium text-gray-400">{timeStr}</span>
                    {isCreator && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          closeAndDeleteRoom(room.id);
                        }}
                        title="Szoba lezárása és törlése"
                        className="rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-1.5 bg-slate-50 px-4 pt-2 text-[11px] font-bold uppercase tracking-wider text-blue-700">
          <MessageSquarePlus size={14} />
          <span>Új beszélgetőszoba nyitása</span>
        </div>
        <TargetSelector
          targets={targets}
          selected={selectedTarget}
          onChange={setSelectedTarget}
        />
        <MessageInput onSend={(text) => createRoom(text, selectedTarget)} />
      </div>
    </div>
  );
}
