import React, { useState } from 'react';
import AdminHeader from './AdminHeader';
import DolgozokLayout from './DolgozokLayout';
import BeosztasLayout from './BeosztasLayout';
import ChatView from '../views/ChatView';
import { Users, Calendar, MessageSquare } from 'lucide-react';

export default function AdminLayout({ session, onLogout }) {
  const [activeTab, setActiveTab] = useState('schedule');

  const tabs = [
    { id: 'workers', label: 'Dolgozók', icon: Users },
    { id: 'schedule', label: 'Beosztás', icon: Calendar },
    { id: 'messages', label: 'Üzenet', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-gray-800">
     <AdminHeader
  session={session}
  onNavigate={setActiveTab}
  onLogout={onLogout}
/>


      <nav className="flex shrink-0 overflow-x-auto border-b border-gray-200 bg-white px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Tartalmi terület */}
      {activeTab === 'workers' && <DolgozokLayout session={session} />}
      {activeTab === 'schedule' && <BeosztasLayout session={session} />}
      {activeTab === 'messages' && <ChatView session={session} onLogout={onLogout} embedded={true} />}
    </div>
  );
}
