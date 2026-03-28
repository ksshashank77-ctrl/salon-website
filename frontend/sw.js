/**
 * Alpha Beauty Admin - Service Worker for Push Notifications
 */

self.addEventListener('push', (event) => {
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: 'img/logo-gold.png', // Fallback to a gold icon if available
    badge: 'img/badge.png',
    data: {
      url: data.url || '/admin.html'
    },
    vibrate: [200, 100, 200]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});
