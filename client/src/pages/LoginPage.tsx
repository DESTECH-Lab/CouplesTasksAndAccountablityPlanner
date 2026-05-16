import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, User } from '../lib/auth';

type LoginPageProps = {
    onLogin: (user: User) => void;
};

const LoginPage = ({ onLogin }: LoginPageProps) => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(username, password);
            onLogin(user);
            navigate('/');
        } catch (err) {
            setError('Invalid credentials or server error.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
                <h1 className="text-3xl font-semibold mb-6 text-center">Couple Accountability Planner</h1>
                <p className="text-slate-400 mb-8 text-center">Login with your accountability partner credentials.</p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <label className="block">
                        <span className="text-slate-300">Username</span>
                        <input
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
                            placeholder="alice"
                            autoComplete="username"
                        />
                    </label>
                    <label className="block">
                        <span className="text-slate-300">Password</span>
                        <input
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
                            placeholder="password123"
                            autoComplete="current-password"
                        />
                    </label>
                    {error && <p className="text-red-400">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
