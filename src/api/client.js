const BASE_URL = 'https://pm.peksegfutar.hu/api'; // A te PHP szervered címe

export const apiRequest = async (endpoint, body = null, pin = null, method = 'POST') => {
  const headers = { 'Content-Type': 'application/json' };
  if (pin) headers['X-Pin'] = pin;

  const options = {
    method,
    headers,
  };

  // GET kéréshez nem csatolunk body-t
  if (body && method !== 'GET') {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${BASE_URL}/${endpoint}`, options);

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || errData.message || 'Szerver hiba történt.');
  }

  return res.json();
};