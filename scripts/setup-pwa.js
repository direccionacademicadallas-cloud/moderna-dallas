#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('📱 Configurando MODERNA DALLAS como PWA para generar APK...\n');

// 1. Crear manifest.json
const manifest = {
  name: "MODERNA DALLAS",
  short_name: "ModernaDallas",
  description: "Sistema de gestión de exámenes - Calidad que distingue",
  start_url: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: "#ffffff",
  theme_color: "#9c0720",
  icons: [
    {
      src: "/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any maskable"
    },
    {
      src: "/icon-512.png", 
      sizes: "512x512",
      type: "image/png",
      purpose: "any maskable"
    }
  ],
  categories: ["education", "productivity"],
  lang: "es",
  dir: "ltr"
};

const manifestPath = 'frontend/public/manifest.json';
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log('✅ manifest.json creado');

// 2. Crear Service Worker
const serviceWorker = `const CACHE_NAME = 'moderna-dallas-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Instalar Service Worker
self.addEventListener('install', (event) => {
  console.log('Service Worker: Instalando...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Cacheando archivos');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activar Service Worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activado');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Eliminando caché antigua');
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Interceptar requests
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Devolver desde caché o hacer fetch
        return response || fetch(event.request);
      })
      .catch(() => {
        // Fallback para páginas offline
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
      })
  );
});`;

const swPath = 'frontend/public/sw.js';
fs.writeFileSync(swPath, serviceWorker);
console.log('✅ Service Worker creado');

// 3. Actualizar index.html para incluir manifest
const indexPath = 'frontend/index.html';
let indexHtml = fs.readFileSync(indexPath, 'utf8');

// Agregar manifest link si no existe
if (!indexHtml.includes('manifest.json')) {
  const manifestLink = '  <link rel="manifest" href="/manifest.json">';
  const themeColorMeta = '  <meta name="theme-color" content="#9c0720">';
  const appleTouchIcon = '  <link rel="apple-touch-icon" href="/icon-192.png">';
  
  indexHtml = indexHtml.replace(
    '</head>',
    `${manifestLink}\n${themeColorMeta}\n${appleTouchIcon}\n  </head>`
  );
  
  fs.writeFileSync(indexPath, indexHtml);
  console.log('✅ index.html actualizado con manifest');
}

// 4. Registrar Service Worker en main.tsx
const mainPath = 'frontend/src/main.tsx';
let mainContent = fs.readFileSync(mainPath, 'utf8');

const swRegistration = `
// Registrar Service Worker para PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✅ Service Worker registrado:', registration);
      })
      .catch((error) => {
        console.log('❌ Error registrando Service Worker:', error);
      });
  });
}`;

if (!mainContent.includes('serviceWorker')) {
  mainContent += swRegistration;
  fs.writeFileSync(mainPath, mainContent);
  console.log('✅ Service Worker registrado en main.tsx');
}

// 5. Crear iconos placeholder (el usuario debe reemplazarlos)
const createPlaceholderIcon = (size) => {
  const svgIcon = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#9c0720"/>
  <circle cx="${size/2}" cy="${size/2}" r="${size/3}" fill="white"/>
  <text x="${size/2}" y="${size/2 + 10}" text-anchor="middle" fill="#9c0720" font-family="Arial" font-size="${size/8}" font-weight="bold">MD</text>
</svg>`;
  
  return svgIcon;
};

// Crear iconos SVG temporales
fs.writeFileSync('frontend/public/icon-192.svg', createPlaceholderIcon(192));
fs.writeFileSync('frontend/public/icon-512.svg', createPlaceholderIcon(512));
console.log('✅ Iconos placeholder creados (reemplaza con iconos PNG reales)');

// 6. Actualizar vite.config.ts para PWA
const viteConfigPath = 'frontend/vite.config.ts';
let viteConfig = fs.readFileSync(viteConfigPath, 'utf8');

if (!viteConfig.includes('VitePWA')) {
  console.log('⚠️  Para PWA completa, instala vite-plugin-pwa:');
  console.log('   cd frontend && npm install vite-plugin-pwa --save-dev');
}

console.log('\n🎉 ¡PWA configurada exitosamente!');
console.log('\n📋 Próximos pasos:');
console.log('1. Reemplazar iconos SVG con PNG reales:');
console.log('   - frontend/public/icon-192.png');
console.log('   - frontend/public/icon-512.png');
console.log('2. Deploy en Render (como ya planeamos)');
console.log('3. Probar PWA en: https://tu-app.onrender.com');
console.log('4. Generar APK en: https://www.pwabuilder.com/');
console.log('\n📱 Tu app será instalable como APK en Android!');

// 7. Crear guía rápida
const quickGuide = `# 📱 Generar APK - Guía Rápida

## ✅ PWA Ya Configurada

Tu aplicación ya está configurada como PWA (Progressive Web App).

## 📋 Pasos para Generar APK:

### 1. Deploy en Render
- Sigue la guía: RENDER_DEPLOYMENT_PASO_A_PASO.md
- Tu app estará en: https://tu-app.onrender.com

### 2. Generar APK Online
- Ve a: https://www.pwabuilder.com/
- Ingresa tu URL: https://tu-app.onrender.com
- Clic "Start" → "Build My PWA"
- Selecciona "Android" → "Download"

### 3. Instalar APK
- Transfiere el APK a tu Android
- Habilita "Instalar apps desconocidas"
- Instala la APK
- ¡Listo! Tendrás MODERNA DALLAS como app nativa

## 🎨 Personalizar Iconos

Reemplaza estos archivos con tus iconos:
- frontend/public/icon-192.png
- frontend/public/icon-512.png

## 📱 Resultado Final

- ✅ App instalable en Android
- ✅ Icono en escritorio
- ✅ Funciona offline (básico)
- ✅ Experiencia nativa

¡Tu aplicación web ahora es una app móvil! 🚀
`;

fs.writeFileSync('GENERAR_APK_RAPIDO.md', quickGuide);
console.log('✅ Guía rápida creada: GENERAR_APK_RAPIDO.md');