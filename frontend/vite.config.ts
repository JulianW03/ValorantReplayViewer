import path from "path"
import tailwindcss from "@tailwindcss/vite"
import { defaultClientConditions, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src")
    },
    conditions: ["source", ...defaultClientConditions],
  },
})
