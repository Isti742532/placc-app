import React, { useState } from 'react';

export default function LoginForm({ onSubmit, error, loading }) {
  const [pin, setPin] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim()) onSubmit(pin);
  };

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
      {error && <div className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">{error}</div>}
      <div>
        <label className="block text-sm font-medium text-gray-700">Négyjegyű PIN kód</label>
        <input
          type="password"
          className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-center text-xl tracking-widest focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          placeholder="••••"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          disabled={loading}
          required
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? 'Azonosítás...' : 'Belépés'}
      </button>
    </form>
  );
}
