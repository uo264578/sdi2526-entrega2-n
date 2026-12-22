import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Puerto fijo: es el que permite el CORS de la API y el que usan las pruebas
  server: { port: 5173, strictPort: true },
})
