import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import { getStoredUser, logout } from './lib/auth';
function App() {
    const [user, setUser] = useState(null);
    useEffect(() => {
        setUser(getStoredUser());
    }, []);
    const handleLogout = () => {
        logout();
        setUser(null);
    };
    const handleLogin = (user) => {
        setUser(user);
    };
    return (_jsx(BrowserRouter, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, { onLogin: handleLogin }) }), _jsx(Route, { path: "/", element: user ? (_jsx(DashboardPage, { user: user, onLogout: handleLogout })) : (_jsx(Navigate, { to: "/login", replace: true })) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: user ? '/' : '/login', replace: true }) })] }) }));
}
export default App;
