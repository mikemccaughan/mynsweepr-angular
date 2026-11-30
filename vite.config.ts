import { defineConfig } from 'vite';
import path from 'node:path';

// https://vitejs.dev/config/
export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@mynsweepr': path.resolve(__dirname, './src/mynsweepr'),
            '@classes': path.resolve(__dirname, './src/mynsweepr/classes'),
            '@dialog': path.resolve(__dirname, './src/app/@shared/components/dialog'),
        },
    },
});