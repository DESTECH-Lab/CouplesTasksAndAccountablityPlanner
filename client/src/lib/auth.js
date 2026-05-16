import api from './api';
const TOKEN_KEY = 'cap_token';
const USER_KEY = 'cap_user';
export const getStoredUser = () => {
    const stored = localStorage.getItem(USER_KEY);
    if (!stored)
        return null;
    try {
        return JSON.parse(stored);
    }
    catch {
        return null;
    }
};
export const getStoredToken = () => {
    return localStorage.getItem(TOKEN_KEY);
};
export const login = async (username, password) => {
    const response = await api.post('/api/auth/login', { username, password });
    const data = response.data;
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user;
};
export const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};
export const isAuthenticated = () => {
    return Boolean(getStoredToken() && getStoredUser());
};
