import { FormEvent, useEffect, useState } from 'react';
import api from '../lib/api';
import { DashboardResponse, DashboardRow, DebtHistoryEntry } from '../types';
import type { User } from '../lib/auth';
import { logout } from '../lib/auth';
import TaskCard from '../components/TaskCard';

type DashboardPageProps = {
    user: User | null;
    onLogout: () => void;
};

type TaskReviewType = 'declaration' | 'completion';
type TaskReviewAction = 'approve' | 'reject';

const DashboardPage = ({ user, onLogout }: DashboardPageProps) => {
    const [dashboard, setDashboard] = useState<DashboardRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formValues, setFormValues] = useState({ category: '', description: '', proofNotes: '' });
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [infoMessage, setInfoMessage] = useState('');
    const [debtHistory, setDebtHistory] = useState<DebtHistoryEntry[]>([]);
    const [debtHistoryLoading, setDebtHistoryLoading] = useState(true);
    const [debtHistoryError, setDebtHistoryError] = useState('');

    const refreshDashboard = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get<DashboardResponse>('/api/dashboard');
            setDashboard(response.data.dashboard);
        } catch (err) {
            setError('Unable to load dashboard.');
        } finally {
            setLoading(false);
        }
    };

    const fetchDebtHistory = async () => {
        setDebtHistoryLoading(true);
        setDebtHistoryError('');
        try {
            const response = await api.get<{ history: DebtHistoryEntry[] }>('/api/debt/history');
            setDebtHistory(response.data.history);
        } catch (err) {
            setDebtHistoryError('Unable to load debt history.');
        } finally {
            setDebtHistoryLoading(false);
        }
    };

    useEffect(() => {
        refreshDashboard();
        fetchDebtHistory();
    }, [user]);

    if (!user) {
        return null;
    }

    const allTasks = dashboard.flatMap((row) => row.tasks);
    const reviewQueue = allTasks.filter(
        (task) => task.userId !== user.id && ['declaration_pending', 'completion_pending_review'].includes(task.status)
    );

    const handleCreateTask = async (event: FormEvent) => {
        event.preventDefault();
        setFormError('');
        setInfoMessage('');
        if (!formValues.category.trim() || !formValues.description.trim()) {
            setFormError('Category and description are required.');
            return;
        }

        setFormLoading(true);
        try {
            await api.post('/api/tasks', {
                category: formValues.category.trim(),
                description: formValues.description.trim(),
                proofNotes: formValues.proofNotes.trim() || undefined,
            });
            setFormValues({ category: '', description: '', proofNotes: '' });
            setInfoMessage('Task created and awaiting partner approval.');
            await refreshDashboard();
        } catch (err: any) {
            setFormError(err.response?.data?.error || 'Unable to create task.');
        } finally {
            setFormLoading(false);
        }
    };

    const handleTaskComplete = async (taskId: number) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.patch(`/api/tasks/${taskId}/complete`);
            setInfoMessage('Completion requested. Waiting on partner review.');
            await refreshDashboard();
        } catch (err: any) {
            setInfoMessage(err.response?.data?.error || 'Unable to request completion.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleTaskReview = async (
        taskId: number,
        type: TaskReviewType,
        action: TaskReviewAction
    ) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.post(`/api/tasks/${taskId}/review`, { type, action });
            setInfoMessage(`Task ${action}d successfully.`);
            await refreshDashboard();
        } catch (err: any) {
            setInfoMessage(err.response?.data?.error || 'Unable to review task.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateTask = async (
        taskId: number,
        data: { category: string; description: string; proofNotes: string }
    ) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.put(`/api/tasks/${taskId}`, data);
            setInfoMessage('Task updated successfully.');
            await refreshDashboard();
        } catch (err: any) {
            setInfoMessage(err.response?.data?.error || 'Unable to update task.');
            throw err;
        } finally {
            setActionLoading(false);
        }
    };

    const handleClearDebt = async (targetUserId: number) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.patch(`/api/debt/clear/${targetUserId}`);
            setInfoMessage('Partner debt cleared successfully.');
            await refreshDashboard();
        } catch (err: any) {
            setInfoMessage(err.response?.data?.error || 'Unable to clear debt.');
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <header className="border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <div>
                        <p className="text-sm text-slate-400">Logged in as</p>
                        <h1 className="text-2xl font-semibold">{user.username}</h1>
                    </div>
                    <button
                        onClick={() => {
                            logout();
                            onLogout();
                        }}
                        className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
                    >
                        Log out
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-6 py-8">
                <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10">
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold">Create a new task</h2>
                            <p className="mt-1 text-sm text-slate-400">Submit before 10:00 AM. Tasks require partner approval.</p>
                        </div>

                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <label className="block">
                                <span className="text-slate-300">Category</span>
                                <input
                                    value={formValues.category}
                                    onChange={(event) => setFormValues((prev) => ({ ...prev, category: event.target.value }))}
                                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
                                    placeholder="Urgent, Personal, Work"
                                />
                            </label>
                            <label className="block">
                                <span className="text-slate-300">Description</span>
                                <textarea
                                    value={formValues.description}
                                    onChange={(event) => setFormValues((prev) => ({ ...prev, description: event.target.value }))}
                                    className="mt-2 h-24 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
                                    placeholder="Describe the task you need accountability for"
                                />
                            </label>
                            <label className="block">
                                <span className="text-slate-300">Proof notes (optional)</span>
                                <input
                                    value={formValues.proofNotes}
                                    onChange={(event) => setFormValues((prev) => ({ ...prev, proofNotes: event.target.value }))}
                                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
                                    placeholder="How you will prove completion"
                                />
                            </label>
                            {formError && <p className="text-red-400">{formError}</p>}
                            {infoMessage && <p className="text-emerald-300">{infoMessage}</p>}
                            <button
                                type="submit"
                                disabled={formLoading}
                                className="w-full rounded-2xl bg-sky-500 px-4 py-3 text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {formLoading ? 'Submitting...' : 'Create task'}
                            </button>
                        </form>
                    </section>

                    <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10">
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-semibold">Review queue</h2>
                                <p className="mt-1 text-sm text-slate-400">Tasks that require your decision.</p>
                            </div>
                            <span className="rounded-2xl bg-slate-800 px-3 py-1 text-sm text-slate-300">{reviewQueue.length} pending</span>
                        </div>
                        {loading ? (
                            <p className="text-slate-400">Loading requests...</p>
                        ) : reviewQueue.length === 0 ? (
                            <p className="text-slate-400">No review requests at the moment.</p>
                        ) : (
                            <div className="space-y-4">
                                {reviewQueue.map((task) => (
                                    <div key={task.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-sm text-slate-400">{task.status === 'declaration_pending' ? 'Declaration' : 'Completion'} review</p>
                                                <h3 className="font-semibold text-slate-100">{task.category}</h3>
                                                <p className="mt-2 text-slate-300">{task.description}</p>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <button
                                                onClick={() => handleTaskReview(task.id, task.status === 'declaration_pending' ? 'declaration' : 'completion', 'approve')}
                                                disabled={actionLoading}
                                                className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleTaskReview(task.id, task.status === 'declaration_pending' ? 'declaration' : 'completion', 'reject')}
                                                disabled={actionLoading}
                                                className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10">
                    <div className="mb-6 flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold">Today’s overview</h2>
                            <p className="mt-1 text-sm text-slate-400">Your tasks and partner status at a glance.</p>
                        </div>
                        <button
                            onClick={refreshDashboard}
                            className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700"
                        >
                            Refresh
                        </button>
                    </div>
                    {loading ? (
                        <p className="text-slate-400">Loading dashboard...</p>
                    ) : error ? (
                        <p className="text-red-400">{error}</p>
                    ) : (
                        <div className="space-y-4">
                            {dashboard.map((row) => (
                                <div key={row.user.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                                    <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-slate-400">User</p>
                                            <h3 className="text-lg font-semibold">{row.user.username}</h3>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm">
                                                <p className="text-slate-400">Debt</p>
                                                <p className="mt-1 text-xl font-semibold text-rose-300">${row.outstandingDebt.toFixed(2)}</p>
                                            </div>
                                            {row.user.id !== user.id && row.outstandingDebt > 0 && (
                                                <button
                                                    onClick={() => handleClearDebt(row.user.id)}
                                                    disabled={actionLoading}
                                                    className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    Clear partner debt
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {Object.entries(row.counts).map(([status, value]) => (
                                            <div key={status} className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
                                                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{status.replace(/_/g, ' ')}</p>
                                                <p className="mt-2 text-2xl font-semibold">{value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10">
                    <div className="mb-4 flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold">Debt history</h2>
                            <p className="mt-1 text-sm text-slate-400">Your outstanding and cleared debt entries.</p>
                        </div>
                        <button
                            onClick={fetchDebtHistory}
                            className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700"
                        >
                            Refresh history
                        </button>
                    </div>
                    {debtHistoryLoading ? (
                        <p className="text-slate-400">Loading debt history...</p>
                    ) : debtHistoryError ? (
                        <p className="text-red-400">{debtHistoryError}</p>
                    ) : debtHistory.length === 0 ? (
                        <p className="text-slate-400">No debt history available.</p>
                    ) : (
                        <div className="space-y-4">
                            {debtHistory.map((debt) => (
                                <div key={debt.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm text-slate-400">Added</p>
                                            <p className="text-lg font-semibold">{new Date(debt.addedAt).toLocaleString()}</p>
                                        </div>
                                        <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm">
                                            <p className="text-slate-400">Amount</p>
                                            <p className="mt-1 text-xl font-semibold text-rose-300">${parseFloat(debt.amount).toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
                                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Reason</p>
                                            <p className="mt-2 text-sm text-slate-300">Task ID {debt.reason ?? 'n/a'}</p>
                                        </div>
                                        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
                                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Status</p>
                                            <p className="mt-2 text-sm text-slate-300">
                                                {debt.clearedAt ? `Cleared on ${new Date(debt.clearedAt).toLocaleDateString()}` : 'Outstanding'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10">
                    <h2 className="text-xl font-semibold">Task feed</h2>
                    <p className="mt-1 text-sm text-slate-400">Current tasks for both users today.</p>
                    <div className="mt-6 space-y-4">
                        {loading && <p className="text-slate-400">Loading tasks...</p>}
                        {!loading && allTasks.length === 0 && (
                            <p className="text-slate-400">No tasks configured for today.</p>
                        )}
                        {!loading && allTasks.map((task) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                currentUserId={user.id}
                                onComplete={handleTaskComplete}
                                onReview={handleTaskReview}
                                onUpdate={handleUpdateTask}
                            />
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default DashboardPage;
