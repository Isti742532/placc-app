// src/components/PinLogin.jsx
import React, { useState } from 'react';
import { AUTH_CONFIG } from '../config/authConfig';
import PinPad from './PinPad';

export default function PinLogin({ onAuthenticated }) {
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Ez a függvény fut le, amikor a PinPad visszaadja a kész 4 számjegyű kódot
  const handlePinComplete = async (completedPin) => {
    setIsLoading(true);
    setError(false);
    
    try {
      const response = await fetch(AUTH_CONFIG.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pin: completedPin }),
      });

      const data = await response.json();

      if (response.ok && (data.status === 'success' || data.user)) {
        onAuthenticated(data.user);
      } else {
        throw new Error(data.message || 'Hibás PIN kód!');
      }
    } catch (err) {
      setError(true);
      setErrorMessage(err.message || 'Hálózati hiba történt.');
      
      // Hibaállapot automatikus feloldása 1.2 másodperc után
      setTimeout(() => {
        setError(false);
      }, 1200);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-4">
      <PinPad 
        onPinComplete={handlePinComplete}
        isLoading={isLoading}
        error={error}
        errorMessage={errorMessage}
      />
    </div>
  );
}
