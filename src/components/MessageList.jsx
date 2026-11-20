// src/components/MessageList.jsx
import React, { useEffect, useRef } from 'react';

export default function MessageList({ messages, currentUserId }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
      {messages.map((msg) => {
        const isMe = Number(msg.senderId) === Number(currentUserId);
        return (
          <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mb-0.5 px-1">
              <span className="font-semibold text-gray-500">{msg.senderName}</span>
              {msg.targetLabel && (
                <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">
                  → {msg.targetLabel}
                </span>
              )}
            </div>
            <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
              isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
            }`}>
              {msg.text}
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
