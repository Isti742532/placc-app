// src/adminLayouts/AdminLayout.jsx
import React from 'react';
import AdminHeader from './AdminHeader';
import DolgozokLayout from './DolgozokLayout';
import BeosztasLayout from './BeosztasLayout';
import ChatView from '../views/ChatView';
import PrintLayout from './PrintLayout';
import { useNavigation } from '../hooks/useNavigation';
import AdminKmLayout from './AdminKmLayout';
import AdminTankLayout from './AdminTankLayout';
import { useChat } from "../hooks/useChat";

export default function AdminLayout({ session, onLogout }) {
  const { tabs, activeTab, setActiveTab } = useNavigation(session);
  const chatState = useChat(session);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-gray-800 print:block print:h-auto print:overflow-visible print:bg-white">

      <AdminHeader
        session={session}
        onNavigate={setActiveTab}
        onLogout={onLogout}
      />

      <nav className="flex shrink-0 overflow-x-auto border-b border-gray-200 bg-white px-4 print:hidden">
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
              {tab.id === 'messages' && chatState.unreadCount > 0 && (
                <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">
                  {chatState.unreadCount}
                </span>
              )}

            </button>
          );
        })}
      </nav>

      {/* Tartalmi terület */}
      {activeTab === 'workers' && <DolgozokLayout session={session} />}
      {activeTab === 'schedule' && <BeosztasLayout session={session} />}
      {activeTab === 'km' && <AdminKmLayout session={session} />}
      {activeTab === 'tank' && <AdminTankLayout session={session} />}
      {activeTab === 'print' && <PrintLayout session={session} />}
      {/* {activeTab === 'print' && <PrintLayout session={session} />} */}
      {activeTab === 'messages' && <ChatView session={session} onLogout={onLogout} embedded={true} chatState={chatState} />}
    </div>
  );
}
