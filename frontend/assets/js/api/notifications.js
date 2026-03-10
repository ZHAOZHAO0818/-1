import { request } from './client.js';

async function fetchNotifications(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return request(`/notifications${query ? `?${query}` : ''}`, { method: 'GET' });
}

async function fetchUnreadNotificationCount() {
  return request('/notifications/unread-count', { method: 'GET' });
}

async function readAllNotifications() {
  return request('/notifications/read-all', { method: 'POST' });
}

export {
  fetchNotifications,
  fetchUnreadNotificationCount,
  readAllNotifications,
};
