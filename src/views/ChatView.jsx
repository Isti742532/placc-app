import React, { useState } from 'react';
import { useChat } from '../hooks/useChat';
import ChatHeader from '../components/ChatHeader';
import TargetSelector from '../components/TargetSelector';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';

export default function ChatView({ session, onLogout, embedded = false }) {
  const { messages, targets, sendMessage } = useChat(session);
  const [selectedTarget, setSelectedTarget] = useState({
    mode: 'all',
    values: [],
    label: 'Mindenkinek'
  });

  const handleSend = (text) => {
    sendMessage(text, selectedTarget);
  };

  return (
    <div className={`flex flex-col bg-slate-50 ${embedded ? 'min-h-0 flex-1' : 'h-screen'}`}>
      {!embedded && <ChatHeader user={session.user} onLogout={onLogout} />}
      <TargetSelector 
        targets={targets} 
        selected={selectedTarget} 
        onChange={setSelectedTarget} 
      />
      <MessageList messages={messages} currentUserId={session.user.id} />
      <MessageInput onSend={handleSend} />
    </div>
  );
}
