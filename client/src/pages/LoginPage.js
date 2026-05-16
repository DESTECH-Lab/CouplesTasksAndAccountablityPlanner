import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../lib/auth';
const LoginPage = ({ onLogin }) => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await login(username, password);
            onLogin(user);
            navigate('/');
        }
        catch (err) {
            setError('Invalid credentials or server error.');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4", children: _jsxs("div", { className: "w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20", children: [_jsx("h1", { className: "text-3xl font-semibold mb-6 text-center", children: "Couple Accountability Planner" }), _jsx("p", { className: "text-slate-400 mb-8 text-center", children: "Login with your accountability partner credentials." }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300", children: "Username" }), _jsx("input", { value: username, onChange: (event) => setUsername(event.target.value), className: "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500", placeholder: "alice", autoComplete: "username" })] }), _jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300", children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (event) => setPassword(event.target.value), className: "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500", placeholder: "password123", autoComplete: "current-password" })] }), error && _jsx("p", { className: "text-red-400", children: error }), _jsx("button", { type: "submit", disabled: loading, className: "w-full rounded-2xl bg-sky-500 px-4 py-3 text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60", children: loading ? 'Signing in...' : 'Sign In' })] })] }) }));
};
export default LoginPage;
