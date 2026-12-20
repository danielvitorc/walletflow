import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Porta lida do ambiente para ficar em sincronia com o compose.yaml
    port: parseInt(process.env.FRONTEND_PORT) || 5173,
    // Necessário para o Vite ser acessível fora do container Docker
    host: '0.0.0.0',
  },
})
