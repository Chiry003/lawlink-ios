import { io } from 'socket.io-client';
import { getToken } from './api';

const WS = 'https://lawlink-server-production.up.railway.app';
let socket = null;
const listeners = new Map();

export function connect() {
  const token = getToken();
  if (!token) return;
  if (socket) socket.disconnect();
  socket = io(WS, { auth: { token }, transports: ['websocket'] });
  socket.on('connect', () => console.log('[WS] connected'));
  socket.on('disconnect', () => console.log('[WS] disconnected'));
  for (const [ev, cbs] of listeners) for (const cb of cbs) socket.on(ev, cb);
}

export function disconnect() {
  if (socket) { socket.disconnect(); socket = null; }
}

export function on(event, cb) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(cb);
  if (socket) socket.on(event, cb);
}

export function off(event, cb) {
  listeners.get(event)?.delete(cb);
  if (socket) socket.off(event, cb);
}

export function sendMsg(data) { socket?.emit('message:send', data); }
export function startTyping(chatId) { socket?.emit('typing:start', { chatId }); }
export function stopTyping(chatId) { socket?.emit('typing:stop', { chatId }); }
