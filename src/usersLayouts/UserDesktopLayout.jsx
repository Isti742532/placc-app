import UserHeader from './UserHeader';
import UserScheduleView from './UserScheduleView';
import ChatView from '../views/ChatView';
import { useNavigation } from '../hooks/useNavigation';
import UserKmLayout from './UserKmLayout';
import UserTankLayout from './UserTankLayout';
import AttendanceView from '../views/AttendanceView';
import { useChat } from '../hooks/useChat';

export default function UserDesktopLayout({ session, onLogout }) {
  const { tabs, activeTab, setActiveTab } = useNavigation(session);
  const chatState = useChat(session);

   return (
     <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-gray-800 print:block print:h-auto print:overflow-visible print:bg-white">

       <UserHeader session={session} onNavigate={setActiveTab} onLogout={onLogout} />

 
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
               {tab.id === 'messages' && chatState.unreadCount > 0 && (
                 <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">
                   {chatState.unreadCount}
                 </span>
               )}

             </button>
           );
         })}
       </nav>
 
       {/* Tartalom */}
       {activeTab === 'schedule' && <UserScheduleView session={session} />}
       {activeTab === 'km' && <UserKmLayout session={session} />}
       {activeTab === 'tank' && <UserTankLayout session={session} />}
       {activeTab === 'attendance' && <AttendanceView session={session} />} 
       {activeTab === 'messages' && <ChatView session={session} onLogout={onLogout} embedded={true} chatState={chatState} />}
     </div>
   );
}
