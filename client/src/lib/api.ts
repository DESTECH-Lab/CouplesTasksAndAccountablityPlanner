import axios from 'axios';

const apiUrl = import.meta.env.MODE === 'production'
    ? (import.meta.env.VITE_API_URL || window.location.origin)
    : (import.meta.env.VITE_API_URL || 'http://localhost:3001');

const api = axios.create({
    baseURL: apiUrl,
    withCredentials: true,
});

const TOKEN_KEY = 'cap_token';

// Add token to request headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem(TOKEN_KEY);
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;