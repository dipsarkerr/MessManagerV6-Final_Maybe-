import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The port is fixed because the server allows only CLIENT_URL (http://localhost:5173)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
