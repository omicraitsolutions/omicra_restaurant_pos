import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { qrcode } from 'vite-plugin-qrcode';

// Tailwind v4 runs as a Vite plugin (see src/index.css: @import "tailwindcss").
// qrcode() prints a QR code of the LAN address in the terminal during `npm run dev`,
// so you can open the POS on a phone/tablet on the same Wi-Fi.
export default defineConfig({
  plugins: [react(), tailwindcss(), qrcode()],
  server: { port: 5178, host: true },
  preview: { port: 4178, host: true },
});
