// Injecte les balises PWA dans le HTML exporté par Expo et crée le
// fallback 404.html pour GitHub Pages.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

const indexPath = 'dist/index.html';
let html = readFileSync(indexPath, 'utf8');

const tags = [
  '<link rel="manifest" href="manifest.webmanifest"/>',
  '<meta name="theme-color" content="#0B0E1A"/>',
  '<link rel="apple-touch-icon" href="icons/icon-192.png"/>',
  '<meta name="mobile-web-app-capable" content="yes"/>',
  '<meta name="apple-mobile-web-app-capable" content="yes"/>',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>',
].join('');

if (!html.includes('manifest.webmanifest')) {
  html = html.replace('</head>', `${tags}</head>`);
  writeFileSync(indexPath, html);
}
copyFileSync(indexPath, 'dist/404.html');
console.log('Balises PWA injectées, 404.html créé.');
