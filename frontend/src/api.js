import { ensureToken } from './keycloak';

const API_URL = import.meta.env.VITE_API_URL || '';

async function apiFetch(path, options = {}) {
  const token = await ensureToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `Erreur ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const booksApi = {
  getAll: () => apiFetch('/api/books'),
  borrow: (id, userId) => apiFetch(`/api/books/${id}/borrow`, {
    method: 'POST',
    body: JSON.stringify({ userId })
  }),
  returnBook: (id) => apiFetch(`/api/books/${id}/return`, { method: 'POST' }),
  create: (book) => apiFetch('/api/books', {
    method: 'POST',
    body: JSON.stringify(book)
  }),
  delete: (id) => apiFetch(`/api/books/${id}`, { method: 'DELETE' })
  ,
  setAvailability: (id, available) => apiFetch(`/api/books/${id}/availability`, { method: 'PATCH', body: JSON.stringify({ available }) })
};

export const notificationsApi = {
  getAll: () => apiFetch('/api/notifications')
  ,
  delete: (id) => apiFetch(`/api/notifications/${id}`, { method: 'DELETE' })
  ,
  deleteAll: () => apiFetch('/api/notifications', { method: 'DELETE' })
};
