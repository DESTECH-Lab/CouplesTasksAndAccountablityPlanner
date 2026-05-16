import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import { getStoredUser, logout } from './lib/auth';
import type { User } from './lib/auth';

function App() {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        setUser(getStoredUser());
    }, []);

    const handleLogout = () => {
        logout();
        setUser(null);
    };

    const handleLogin = (user: User) => {
        setUser(user);
    };

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
                <Route
                    path="/"
                    element={
                        user ? (
                            <DashboardPage user={user} onLogout={handleLogout} />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
                <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;