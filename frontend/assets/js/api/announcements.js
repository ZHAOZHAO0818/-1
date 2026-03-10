import { request } from './client.js';

async function fetchAnnouncements() {
  return request('/announcements', { method: 'GET' });
}

async function createAnnouncement(payload) {
  return request('/announcements', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export { fetchAnnouncements, createAnnouncement };
