import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

function copyLegacyScriptsPlugin() {
  return {
    name: 'copy-legacy-scripts',
    closeBundle() {
      const distJsDir = path.resolve(__dirname, 'dist', 'js');
      fs.mkdirSync(distJsDir, { recursive: true });
      ['firebase.js', 'script.js'].forEach((file) => {
        const srcPath = path.resolve(__dirname, 'js', file);
        const destPath = path.resolve(distJsDir, file);
        if (fs.existsSync(srcPath)) {
          fs.copyFileSync(srcPath, destPath);
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [copyLegacyScriptsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          product: path.resolve(__dirname, 'product.html'),
          checkout: path.resolve(__dirname, 'checkout.html'),
          about: path.resolve(__dirname, 'about.html'),
          contact: path.resolve(__dirname, 'contact.html'),
          reviews: path.resolve(__dirname, 'reviews.html'),
          faq: path.resolve(__dirname, 'faq.html'),
          privacy: path.resolve(__dirname, 'privacy.html'),
          terms: path.resolve(__dirname, 'terms.html'),
          admin: path.resolve(__dirname, 'admin.html'),
          adminSub: path.resolve(__dirname, 'admin/index.html'),
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
