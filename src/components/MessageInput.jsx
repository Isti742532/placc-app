import React, { useState } from 'react';
import { Send } from 'lucide-react';

export default function MessageInput({ onSend }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="border-t bg-white p-4 flex gap-2 items-center">
      <input
        type="text"
        className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        placeholder="Írj egy üzenetet..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="rounded-xl bg-blue-600 p-3 text-white transition hover:bg-blue-700 shadow-sm shadow-blue-500/20">
        <Send size={18} />
      </button>
    </form>
  );
}
