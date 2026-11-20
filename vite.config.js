import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite'; // [ÚJ v4]

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // [ÚJ v4] - Mindig a react() után kapjon helyet
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
       // EZT ADD HOZZÁ, hogy fejlesztői módban is telepíthető legyen:
      devOptions: {
        enabled: true
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        navigateFallbackDenylist: [/firebase-messaging-sw\.js$/]
      },
      manifest: {
        name: 'Pm-pékség-App',
        short_name: 'DolgozóApp',
        description: 'Belső vállalati kommunikációs rendszer',
        theme_color: '#2563eb',
        background_color: '#f8fafc',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ]
});
