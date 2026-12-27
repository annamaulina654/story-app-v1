import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { NetworkFirst, CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { BASE_URL, ACCESS_TOKEN_KEY } from './config';
import Database from './data/database';
 
const manifest = self.__WB_MANIFEST;
precacheAndRoute(manifest, {
  ignoreURLParametersMatching: [/^source$/, /^utm_/, /^fbclid$/],
});
 
registerRoute(
  ({ url }) => {
    return url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com';
  },
  new CacheFirst({
    cacheName: 'google-fonts',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  }),
);
registerRoute(
  ({ url }) => {
    return url.origin === 'https://cdnjs.cloudflare.com' || url.origin.includes('fontawesome');
  },
  new CacheFirst({
    cacheName: 'fontawesome',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  }),
);
registerRoute(
  ({ url }) => {
    return url.origin === 'https://ui-avatars.com';
  },
  new CacheFirst({
    cacheName: 'avatars-api',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
);
registerRoute(
  ({ request, url }) => {
    const baseUrl = new URL(BASE_URL);
    return baseUrl.origin === url.origin && request.destination !== 'image';
  },
  new NetworkFirst({
    cacheName: 'storyapp-api',
  }),
);
registerRoute(
  ({ request, url }) => {
    const baseUrl = new URL(BASE_URL);
    return baseUrl.origin === url.origin && request.destination === 'image';
  },
  new StaleWhileRevalidate({
    cacheName: 'storyapp-api-images',
  }),
);
registerRoute(
  ({ url }) => {
    return (
      url.origin.includes('maptiler') ||
      url.hostname.endsWith('tile.openstreetmap.org') ||
      url.hostname === 'server.arcgisonline.com'
    );
  },
  new CacheFirst({
    cacheName: 'map-tiles',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  }),
);

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

async function findLatestStory(bodyText = '') {
  try {
    const token = await Database.getMeta(ACCESS_TOKEN_KEY);
    if (!token) return null;

    const response = await fetch(`${BASE_URL}/stories?page=1&size=10`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return null;

    const { listStory = [] } = await response.json();
    if (listStory.length === 0) return null;

    const matched = listStory.find(
      (story) => story.description && bodyText.includes(story.description),
    );
    return matched || listStory[0];
  } catch (error) {
    console.error('findLatestStory:', error);
    return null;
  }
}

self.addEventListener('push', (event) => {
  console.log('Service worker pushing...');

  async function showNotification() {
    let title = 'StoryApp';
    let options = {
      body: 'Ada cerita baru yang dibagikan!',
      icon: new URL('images/icons/icon-x192.png', self.registration.scope).href,
      badge: new URL('images/icons/icon-x96.png', self.registration.scope).href,
    };

    try {
      if (event.data) {
        const parsed = event.data.json();
        title = parsed.title || title;
        options = { ...options, ...(parsed.options || {}) };
      }
    } catch (error) {
      try {
        options.body = event.data.text() || options.body;
      } catch (e) {
        console.error('Error parsing push payload:', e);
      }
    }

    const story = await findLatestStory(options.body);
    const storyId = options.data?.id || story?.id || '';

    if (story?.photoUrl && !options.image) {
      options.image = story.photoUrl;
    }

    options = {
      ...options,
      data: { ...(options.data || {}), id: storyId },
      actions: storyId
        ? [{ action: 'open-detail', title: 'Lihat Detail Cerita' }]
        : [{ action: 'open-home', title: 'Buka StoryApp' }],
    };

    await self.registration.showNotification(title, options);
  }

  event.waitUntil(showNotification());
});

self.addEventListener('notificationclick', (event) => {
  console.log('Notifikasi diklik!');
  event.notification.close();

  const payloadData = event.notification.data;
  const storyId = payloadData ? payloadData.id : null;

  const targetPath = storyId && event.action !== 'open-home' ? `#/stories/${storyId}` : '#/';
  const targetUrl = new URL(targetPath, self.registration.scope).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});