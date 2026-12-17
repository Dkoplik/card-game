import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactNativeWeb from "vite-plugin-react-native-web";

export default defineConfig({
  base: "/card-game/",

  plugins: [react(), reactNativeWeb()],
  resolve: {
    alias: { "react-native": "react-native-web" },
    extensions: [".web.js", ".web.jsx", ".js", ".jsx", ".json"],
  },
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  },
  server: {
    port: 5173,
  },
});
