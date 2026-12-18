const CACHE_NAME = 'ai-quiz-offline-v19';

const IS_DEV_HOST =
  self.location.hostname === 'localhost' ||
  self.location.hostname === '127.0.0.1' ||
  self.location.hostname.startsWith('ais-dev-');

const PRECACHE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  // Achievement illustrations
  '/images/achievements/explorer.jpg',
  '/images/achievements/beginner.jpg',
  '/images/achievements/learner.jpg',
  '/images/achievements/enthusiast.jpg',
  '/images/achievements/expert.jpg',
  '/images/achievements/champion.jpg',
  // CAPTCHA photos
  '/images/captcha/calculator.jpg',
  '/images/captcha/email-spam.jpg',
  '/images/captcha/face-id.jpg',
  '/images/captcha/maps.jpg',
  '/images/captcha/netflix.jpg',
  '/images/captcha/seq-collect.jpg',
  '/images/captcha/seq-evaluate.jpg',
  '/images/captcha/seq-prepare.jpg',
  '/images/captcha/seq-train.jpg',
  '/images/captcha/tv-remote.jpg',
  '/images/captcha/usb-drive.jpg',
  '/images/captcha/voice-assistant.jpg',
  '/images/captcha/wall-clock.jpg',
  // AI & Company SVG logos
  '/images/logos/anthropic.svg',
  '/images/logos/chatgpt.svg',
  '/images/logos/claude.svg',
  '/images/logos/deepseek.svg',
  '/images/logos/excel.svg',
  '/images/logos/gemini.svg',
  '/images/logos/google.svg',
  '/images/logos/llama.svg',
  '/images/logos/meta.svg',
  '/images/logos/midjourney.svg',
  '/images/logos/openai.svg',
  '/images/logos/powerpoint.svg',
  '/images/logos/vlc.svg',
  '/images/logos/windows.svg',
];

function isHtmlResponse(response) {
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  return ct.includes('text/html');
}

async function clearAllQuizCaches() {
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
}

async function precacheAppShellAndBundles() {
  if (IS_DEV_HOST) return;

  const cache = await caches.open(CACHE_NAME);

  // Inspect root HTML first to verify production build (never cache Next.js dev server bundles)
  try {
    const res = await fetch('/', { cache: 'reload' });
    if (!res || !res.ok || !isHtmlResponse(res)) return;

    const html = await res.clone().text();
    if (
      html.includes('hmr-client') ||
      html.includes('next-devtools') ||
      html.includes('webpack-hmr')
    ) {
      return;
    }

    await cache.put('/', res);

    const matches = html.match(/\/_next\/static\/[^"'\s<>)]+/g) || [];
    const uniqueUrls = Array.from(new Set(matches));
    await Promise.allSettled(
      uniqueUrls.map(async (assetUrl) => {
        const assetRes = await fetch(assetUrl, { cache: 'reload' });
        if (assetRes && assetRes.ok && !isHtmlResponse(assetRes)) {
          await cache.put(assetUrl, assetRes);
        }
      })
    );
  } catch {
    // Ignore errors during offline install
  }

  // Cache known static assets & images
  await Promise.allSettled(
    PRECACHE_ASSETS.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
    )
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheAppShellAndBundles().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      if (IS_DEV_HOST) {
        await clearAllQuizCaches();
        await self.clients.claim();
        return;
      }

      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  if (IS_DEV_HOST) return;

  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (
    url.pathname.startsWith('/_next/webpack-hmr') ||
    url.pathname.startsWith('/__nextjs') ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  // Navigation requests: Network-first with cached '/' fallback for offline boot
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((networkRes) => {
          if (networkRes && networkRes.ok && isHtmlResponse(networkRes)) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkRes;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);
          if (cachedPage) return cachedPage;
          const cachedRoot = await caches.match('/');
          return cachedRoot || Response.error();
        })
    );
    return;
  }

  // Static Next.js assets, images, icons, and manifest: never cache or serve HTML as JS/CSS
  const expectsNonHtml =
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'image' ||
    request.destination === 'font' ||
    url.pathname.startsWith('/_next/static/');

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse && expectsNonHtml && isHtmlResponse(cachedResponse)) {
        cachedResponse = undefined;
      }

      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.ok &&
            (!expectsNonHtml || !isHtmlResponse(networkResponse))
          ) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse || Response.error());

      return cachedResponse || fetchPromise;
    })
  );
});
