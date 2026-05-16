import api from './api';

export type User = {
    id: number;
    username: string;
    partnerId: number;
    timezoneOffset: number;
};

const TOKEN_KEY = 'cap_token';
const USER_KEY = 'cap_user';

export const getStoredUser = (): User | null => {
    const stored = localStorage.getItem(USER_KEY);
    if (!stored) return null;
    try {
        return JSON.parse(stored) as User;
    } catch {
        return null;
    }
};

export const getStoredToken = (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
};

export const login = async (username: string, password: string): Promise<User> => {
    const response = await api.post('/api/auth/login', { username, password });
    const data = response.data;
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user as User;
};

export const logout = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

export const isAuthenticated = (): boolean => {
    return Boolean(getStoredToken() && getStoredUser());
};
