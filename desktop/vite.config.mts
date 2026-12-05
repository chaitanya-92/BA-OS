import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
export default defineConfig({plugins:[react(),tailwindcss()],resolve:{dedupe:["react","react-dom"],alias:{"@heroicons/react":fileURLToPath(new URL("./node_modules/@heroicons/react",import.meta.url)),"@":fileURLToPath(new URL("../",import.meta.url)),zod:fileURLToPath(new URL("./node_modules/zod/index.js",import.meta.url))}},server:{port:1420,strictPort:true,host:"127.0.0.1",fs:{allow:[".."]}},build:{target:"es2021"}});
