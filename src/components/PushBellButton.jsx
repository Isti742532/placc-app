import React from 'react';
import { Bell, BellRing, BellOff } from 'lucide-react';
import { usePushSubscription } from '../hooks/usePushSubscription';

export default function PushBellButton({ session, compact = false }) {
  const { status, loading, subscribe } = usePushSubscription(session);

  const padding = compact ? 'p-1.5 rounded-lg' : 'p-2 rounded-xl';
  const iconSize = compact ? 18 : 20;

  if (status === 'granted') {
    return (
      <button
        type="button"
        onClick={subscribe}
        disabled={loading}
        title="Push értesítések aktívak (Kattints az újraszinkronizáláshoz)"
        className={`${padding} text-emerald-600 transition hover:bg-emerald-50 ${loading ? 'animate-pulse' : ''}`}
      >
        <BellRing size={iconSize} />
      </button>
    );
  }

  if (status === 'denied') {
    return (
      <button
        type="button"
        onClick={subscribe}
        title="Értesítések letiltva a böngészőben"
        className={`${padding} text-red-400 transition hover:bg-red-50`}
      >
        <BellOff size={iconSize} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={subscribe}
      disabled={loading}
      title="Feliratkozás push értesítésekre"
      className={`${padding} text-amber-500 transition hover:bg-amber-50 ${loading ? 'animate-pulse' : 'animate-bounce'}`}
    >
      <Bell size={iconSize} />
    </button>
  );
}
