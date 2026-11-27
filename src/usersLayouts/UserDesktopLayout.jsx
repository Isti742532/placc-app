import React, { useState } from 'react';
import UserHeader from './UserHeader';
import UserScheduleView from './UserScheduleView';
import ChatView from '../views/ChatView';
import { Calendar, MessageSquare } from 'lucide-react';
import { useNavigation } from '../hooks/useNavigation';
import UserKmLayout from './UserKmLayouts';
import UserTankLayout from './UserTankLayout';

export default function UserDesktopLayout({ session, onLogout }) {
  const { tabs, activeTab, setActiveTab } = useNavigation(session);
 
   return (
     <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-gray-800">
       <UserHeader session={session} onLogout={onLogout} />
 
       {/* Dinamikus tab választó sáv */}
       <nav className="flex shrink-0 border-b border-gray-200 bg-white print:hidden">
         {tabs.map((tab) => {
           const Icon = tab.icon;
           const isActive = activeTab === tab.id;
           return (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-bold transition-colors ${
                 isActive
                   ? 'border-blue-600 text-blue-600'
                   : 'border-transparent text-gray-500'
               }`}
             >
               <Icon size={15} />
               <span>{tab.label}</span>
             </button>
           );
         })}
       </nav>
 
       {/* Tartalom */}
       {activeTab === 'schedule' && <UserScheduleView session={session} />}
       {activeTab === 'km' && <UserKmLayout session={session} />}
       {activeTab === 'tank' && <UserTankLayout session={session} />}
       {activeTab === 'messages' && <ChatView session={session} onLogout={onLogout} embedded={true} />}
     </div>
   );
}
