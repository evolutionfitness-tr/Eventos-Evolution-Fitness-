/**
 * service-worker.js
 * Cache básico "app shell" para permitir uso offline do Evolution Eventos.
 */

const CACHE_NOME = 'evolution-eventos-v8';

const ARQUIVOS_APP_SHELL = [
  './index.html',
  './admin.html',
  './manifest.json',
  './style/variables.css',
  './style/components.css',
  './style/animations.css',
  './style/style.css',
  './style/intro.css',
  './scripts/app.js',
  './scripts/intro.js',
  './scripts/tema-junino.js',
  './scripts/integracoes.js',
  './scripts/admin.js',
  './scripts/database.js',
  './scripts/event.js',
  './scripts/storage.js',
  './scripts/ui.js',
  './utils/helpers.js',
  './utils/modal.js',
  './utils/toast.js',
  './data/events.json',
  './data/items.json',
  './data/participants.json',
  './assets/logo/logo.svg',
  './assets/icons/icon-192.svg',
  './assets/icons/icon-512.svg',
  './assets/icons/icon-maskable.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable.png',
  './assets/images/evento-capa.svg',
  './assets/images/arraia-personagem.jpg',
  './assets/audio/tema-junino.mp3',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NOME).then((cache) =>
      Promise.allSettled(ARQUIVOS_APP_SHELL.map((arquivo) => cache.add(arquivo)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== CACHE_NOME).map((c) => caches.delete(c)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return;

  // Estratégia "rede primeiro": sempre tenta buscar a versão mais nova na
  // internet. Só usa a cópia salva localmente se a pessoa estiver offline.
  // Isso garante que qualquer atualização do site chega automaticamente
  // para todo mundo, sem precisar limpar dados do navegador.
  evento.respondWith(
    fetch(evento.request)
      .then((respostaRede) => {
        const clone = respostaRede.clone();
        caches.open(CACHE_NOME).then((cache) => cache.put(evento.request, clone));
        return respostaRede;
      })
      .catch(() =>
        caches.match(evento.request).then((respostaCache) => respostaCache || caches.match('./index.html'))
      )
  );
});
