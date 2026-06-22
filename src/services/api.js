const BASE = 'https://lawlink-server-production.up.railway.app/api';

let token = localStorage.getItem('token');

export function setToken(t) {
  token = t;
  if (t) localStorage.setItem('token', t);
  else localStorage.removeItem('token');
}

export function getToken() { return token; }

async function request(path, opts = {}) {
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  login: (account, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ account, password }) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => request('/auth/profile'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  searchUsers: (q) => request(`/users/search?q=${encodeURIComponent(q)}`),
  getChats: () => request('/chats'),
  createPrivateChat: (userId) => request('/chats/private', { method: 'POST', body: JSON.stringify({ userId }) }),
  createGroup: (name, memberIds) => request('/chats/group', { method: 'POST', body: JSON.stringify({ name, memberIds }) }),
  getChatDetail: (id) => request(`/chats/${id}`),
  getMessages: (chatId) => request(`/chats/${chatId}/messages`),
  addMember: (chatId, userId) => request(`/chats/${chatId}/members`, { method: 'POST', body: JSON.stringify({ userId }) }),
  removeMember: (chatId, userId) => request(`/chats/${chatId}/members/${userId}`, { method: 'DELETE' }),
};
