import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from "@originjs/vite-plugin-federation";

// https://vite.dev/config/
export default defineConfig({
  // base: "/shipment/",
   plugins: [
    react(),
    federation({
      name: "shipment",
      filename: "remoteEntry.js",
      exposes: {
        "./ShipmentSidebar": "./src/App.jsx", 
        // "./AdmissionMainDash": './src/Components/DashBoard/AdmissionMainDash.jsx'
       
      },
      shared: {
        react: {
          singleton: true,
          eager: true,
          requiredVersion: '^18.2.0',
        },
        "react-dom": {
          singleton: true,
          eager: true,
          requiredVersion: '^18.2.0',
        },
        "react-router-dom": {
          singleton: true,
          eager: true,
          requiredVersion: '^6.22.3',
        },
      },
    }),
  ],
  build: {
    modulePreload: false,
    target: "esnext",
    minify: false,
    cssCodeSplit: false,
    
  },
  server: {
    port: 5173,
    strictPort: true,
  },
})
