import axios from 'axios';

let _store;
export const injectStore = (s) => { _store = s; };

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token to requests
api.interceptors.request.use((config) => {
  const state = _store?.getState();
  const token = state?.auth?.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const state = _store?.getState();
        const refreshToken = state?.auth?.refreshToken;

        if (!refreshToken) {
          const { logout } = await import('../redux/authSlice');
          _store?.dispatch(logout());
          return Promise.reject(error);
        }

        const { data } = await axios.post('/api/auth/refresh', { refreshToken });

        const { setCredentials } = await import('../redux/authSlice');
        _store?.dispatch(setCredentials({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        }));

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        const { logout } = await import('../redux/authSlice');
        _store?.dispatch(logout());
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
