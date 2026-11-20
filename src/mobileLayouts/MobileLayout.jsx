import React, { useState } from 'react';
import MobileHeader from './MobileHeader';
import MobileScheduleView from './MobileScheduleView';
import ChatView from '../views/ChatView';
import { Calendar, MessageSquare } from 'lucide-react';

export default function MobileLayout({ session, onLogout }) {
  const [activeTab, setActiveTab] = useState('schedule');

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-gray-800">
      <MobileHeader session={session} onLogout={onLogout} />


      {/* Tab választó sáv */}
      <nav className="grid shrink-0 grid-cols-2 border-b border-gray-200 bg-white">
        <button
          onClick={() => setActiveTab('schedule')}
          className={`flex items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-bold transition-colors ${
            activeTab === 'schedule'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500'
          }`}
        >
          <Calendar size={15} />
          <span>Beosztás</span>
        </button>

        <button
          onClick={() => setActiveTab('messages')}
          className={`flex items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-bold transition-colors ${
            activeTab === 'messages'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500'
          }`}
        >
          <MessageSquare size={15} />
          <span>Üzenet</span>
        </button>
      </nav>

      {/* Tartalom */}
      {activeTab === 'schedule' && <MobileScheduleView session={session} />}
      {activeTab === 'messages' && <ChatView session={session} onLogout={onLogout} embedded={true} />}
    </div>
  );
}
