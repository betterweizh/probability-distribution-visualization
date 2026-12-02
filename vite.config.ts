import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// A relative base lets the built site work under any GitHub Pages path
// (https://<user>.github.io/<repo>/) without configuration.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
