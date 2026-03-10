import { request } from './client.js';

async function fetchActivities() {
  return request('/activities', { method: 'GET' });
}

async function createActivity(payload) {
  return request('/activities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export { fetchActivities, createActivity };
