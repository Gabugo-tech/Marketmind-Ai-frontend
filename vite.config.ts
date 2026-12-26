import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'pwa-192x192.png', 'pwa-512x512.png'],

      manifest: {
        id: 'com.marketmind.ai',
        name: 'MarketMind AI',
        short_name: 'MarketMind',
        description: 'Smart Market Inventory Management and AI-Powered Sales Forecasting for Onitsha Traders',
        theme_color: '#10b981',
        background_color: '#0F172A',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        lang: 'en',
        dir: 'ltr',
        categories: ['business', 'finance', 'productivity'],

        // IARC rating — 'Everyone' (suitable for all ages, business app)
        iarc_rating_id: 'e84b072d-71b3-4d3e-86ae-31a8ce4e53b7',

        // Tell browsers this is a web app (not prefer native)
        prefer_related_applications: false,

        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],

        // Screenshots — wide (desktop) + narrow (mobile) for Play Store
        screenshots: [
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            // form_factor 'narrow' = mobile screenshot
            form_factor: 'narrow',
            label: 'MarketMind AI on mobile',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            // form_factor 'wide' = desktop/tablet screenshot
            form_factor: 'wide',
            label: 'MarketMind AI on desktop',
          },
        ],

        // App shortcuts — appear on long-press of icon on Android
        shortcuts: [
          {
            name: 'Dashboard',
            short_name: 'Dashboard',
            url: '/dashboard',
            description: 'View your business dashboard',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
          {
            name: 'Record Sale',
            short_name: 'New Sale',
            url: '/sales',
            description: 'Record a new sale',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
          {
            name: 'Inventory',
            short_name: 'Inventory',
            url: '/inventory',
            description: 'Manage your inventory',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
        ],

        // launch_handler — single instance, focus existing window if already open
        launch_handler: {
          client_mode: ['focus-existing', 'auto'],
        },

        // share_target — allow sharing text/URLs into the app
        share_target: {
          action: '/dashboard',
          method: 'GET',
          params: {
            title: 'title',
            text: 'text',
            url: 'url',
          },
        },
      },

      workbox: {
        // Precache all built assets so the app works fully offline
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}'],

        // Don't skip waiting — activate new SW immediately
        skipWaiting: true,
        clientsClaim: true,

        runtimeCaching: [
          {
            // Analytics: network first, 5-min cache
            urlPattern: /^https:\/\/.*\/api\/analytics\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'analytics-cache',
              expiration: { maxAgeSeconds: 300 },
            },
          },
          {
            // Dashboard stats: network first, 1-min cache
            urlPattern: /^https:\/\/.*\/api\/.*dashboard.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'dashboard-cache',
              expiration: { maxAgeSeconds: 60 },
            },
          },
          {
            // All other API calls: network first, fallback to cache
            urlPattern: /^https:\/\/.*\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: { maxAgeSeconds: 60 * 5 },
              networkTimeoutSeconds: 10,
            },
          },
          {
            // Google Fonts: cache forever
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: { maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],

  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },

  build: {
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/react-router/')
          ) {
            return 'vendor-react';
          }
          if (
            id.includes('node_modules/recharts') ||
            id.includes('node_modules/framer-motion') ||
            id.includes('node_modules/d3-')
          ) {
            return 'vendor-charts';
          }
          if (id.includes('node_modules/@tanstack/')) {
            return 'vendor-query';
          }
          if (
            id.includes('node_modules/date-fns') ||
            id.includes('node_modules/clsx') ||
            id.includes('node_modules/tailwind-merge') ||
            id.includes('node_modules/lucide-react')
          ) {
            return 'vendor-utils';
          }
          if (
            id.includes('node_modules/axios') ||
            id.includes('node_modules/zustand') ||
            id.includes('node_modules/react-hot-toast')
          ) {
            return 'vendor-misc';
          }
        },
      },
    },
  },

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
