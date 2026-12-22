import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Keep long-lived vendor code in its own cacheable chunks instead of
        // re-downloading it whenever app code changes.
        manualChunks(id) {
          const path = id.replace(/\\/g, '/');
          if (!path.includes('/node_modules/')) return undefined;
          if (path.includes('/@supabase/')) return 'vendor-supabase';
          if (path.includes('/@tanstack/')) return 'vendor-query';
          if (path.includes('/react-router') || path.includes('/@remix-run/')) return 'vendor-router';
          if (path.includes('/react-dom/') || path.includes('/react/') || path.includes('/scheduler/')) return 'vendor-react';
          if (path.includes('/@radix-ui/')) return 'vendor-radix';
          if (path.includes('/lucide-react/')) return 'vendor-icons';
          if (path.includes('/sonner/')) return 'vendor-sonner';
          return undefined;
        },
      },
    },
  },
});
