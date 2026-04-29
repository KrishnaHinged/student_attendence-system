import { io } from 'socket.io-client';
import { store } from '../redux/store';

let socket = null;

export const connectSocket = () => {
  const state = store.getState();
  const token = state.auth.accessToken;

  if (!token || socket?.connected) return;

  socket = io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
