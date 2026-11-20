import React from 'react';
import PinPad from '../components/PinPad';

export default function LoginView({ onLogin, error, loading }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 text-white">
      <PinPad 
        onPinComplete={onLogin} 
        isLoading={loading} 
        error={!!error} 
        errorMessage={error} 
      />
    </div>
  );
}
