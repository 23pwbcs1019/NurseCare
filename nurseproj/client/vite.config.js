import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// In local development the web app forwards /api calls to the API on port 3000.
export default defineConfig({ plugins: [react()], server: { proxy: { '/api': 'http://localhost:3000' } } });
