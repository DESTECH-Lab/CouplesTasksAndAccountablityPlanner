import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { logout } from '../lib/auth';
import TaskCard from '../components/TaskCard';
const DashboardPage = ({ user, onLogout }) => {
    const [dashboard, setDashboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formValues, setFormValues] = useState({ category: '', description: '', proofNotes: '' });
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [infoMessage, setInfoMessage] = useState('');
    const [debtHistory, setDebtHistory] = useState([]);
    const [debtHistoryLoading, setDebtHistoryLoading] = useState(true);
    const [debtHistoryError, setDebtHistoryError] = useState('');
    const refreshDashboard = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/dashboard');
            setDashboard(response.data.dashboard);
        }
        catch (err) {
            setError('Unable to load dashboard.');
        }
        finally {
            setLoading(false);
        }
    };
    const fetchDebtHistory = async () => {
        setDebtHistoryLoading(true);
        setDebtHistoryError('');
        try {
            const response = await api.get('/api/debt/history');
            setDebtHistory(response.data.history);
        }
        catch (err) {
            setDebtHistoryError('Unable to load debt history.');
        }
        finally {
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
    const reviewQueue = allTasks.filter((task) => task.userId !== user.id && ['declaration_pending', 'completion_pending_review'].includes(task.status));
    const handleCreateTask = async (event) => {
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
        }
        catch (err) {
            setFormError(err.response?.data?.error || 'Unable to create task.');
        }
        finally {
            setFormLoading(false);
        }
    };
    const handleTaskComplete = async (taskId) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.patch(`/api/tasks/${taskId}/complete`);
            setInfoMessage('Completion requested. Waiting on partner review.');
            await refreshDashboard();
        }
        catch (err) {
            setInfoMessage(err.response?.data?.error || 'Unable to request completion.');
        }
        finally {
            setActionLoading(false);
        }
    };
    const handleTaskReview = async (taskId, type, action) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.post(`/api/tasks/${taskId}/review`, { type, action });
            setInfoMessage(`Task ${action}d successfully.`);
            await refreshDashboard();
        }
        catch (err) {
            setInfoMessage(err.response?.data?.error || 'Unable to review task.');
        }
        finally {
            setActionLoading(false);
        }
    };
    const handleUpdateTask = async (taskId, data) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.put(`/api/tasks/${taskId}`, data);
            setInfoMessage('Task updated successfully.');
            await refreshDashboard();
        }
        catch (err) {
            setInfoMessage(err.response?.data?.error || 'Unable to update task.');
            throw err;
        }
        finally {
            setActionLoading(false);
        }
    };
    const handleClearDebt = async (targetUserId) => {
        setActionLoading(true);
        setInfoMessage('');
        try {
            await api.patch(`/api/debt/clear/${targetUserId}`);
            setInfoMessage('Partner debt cleared successfully.');
            await refreshDashboard();
        }
        catch (err) {
            setInfoMessage(err.response?.data?.error || 'Unable to clear debt.');
        }
        finally {
            setActionLoading(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen bg-slate-950 text-slate-100", children: [_jsx("header", { className: "border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur-sm", children: _jsxs("div", { className: "mx-auto flex max-w-7xl items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-400", children: "Logged in as" }), _jsx("h1", { className: "text-2xl font-semibold", children: user.username })] }), _jsx("button", { onClick: () => {
                                logout();
                                onLogout();
                            }, className: "rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400", children: "Log out" })] }) }), _jsxs("main", { className: "mx-auto max-w-7xl px-6 py-8", children: [_jsxs("div", { className: "grid gap-6 lg:grid-cols-[1.2fr_0.8fr]", children: [_jsxs("section", { className: "rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Create a new task" }), _jsx("p", { className: "mt-1 text-sm text-slate-400", children: "Submit before 10:00 AM. Tasks require partner approval." })] }), _jsxs("form", { onSubmit: handleCreateTask, className: "space-y-4", children: [_jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300", children: "Category" }), _jsx("input", { value: formValues.category, onChange: (event) => setFormValues((prev) => ({ ...prev, category: event.target.value })), className: "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500", placeholder: "Urgent, Personal, Work" })] }), _jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300", children: "Description" }), _jsx("textarea", { value: formValues.description, onChange: (event) => setFormValues((prev) => ({ ...prev, description: event.target.value })), className: "mt-2 h-24 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500", placeholder: "Describe the task you need accountability for" })] }), _jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300", children: "Proof notes (optional)" }), _jsx("input", { value: formValues.proofNotes, onChange: (event) => setFormValues((prev) => ({ ...prev, proofNotes: event.target.value })), className: "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500", placeholder: "How you will prove completion" })] }), formError && _jsx("p", { className: "text-red-400", children: formError }), infoMessage && _jsx("p", { className: "text-emerald-300", children: infoMessage }), _jsx("button", { type: "submit", disabled: formLoading, className: "w-full rounded-2xl bg-sky-500 px-4 py-3 text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60", children: formLoading ? 'Submitting...' : 'Create task' })] })] }), _jsxs("section", { className: "rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10", children: [_jsxs("div", { className: "mb-4 flex items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-xl font-semibold", children: "Review queue" }), _jsx("p", { className: "mt-1 text-sm text-slate-400", children: "Tasks that require your decision." })] }), _jsxs("span", { className: "rounded-2xl bg-slate-800 px-3 py-1 text-sm text-slate-300", children: [reviewQueue.length, " pending"] })] }), loading ? (_jsx("p", { className: "text-slate-400", children: "Loading requests..." })) : reviewQueue.length === 0 ? (_jsx("p", { className: "text-slate-400", children: "No review requests at the moment." })) : (_jsx("div", { className: "space-y-4", children: reviewQueue.map((task) => (_jsxs("div", { className: "rounded-3xl border border-slate-800 bg-slate-950 p-4", children: [_jsx("div", { className: "flex items-start justify-between gap-4", children: _jsxs("div", { children: [_jsxs("p", { className: "text-sm text-slate-400", children: [task.status === 'declaration_pending' ? 'Declaration' : 'Completion', " review"] }), _jsx("h3", { className: "font-semibold text-slate-100", children: task.category }), _jsx("p", { className: "mt-2 text-slate-300", children: task.description })] }) }), _jsxs("div", { className: "mt-4 flex flex-wrap gap-2", children: [_jsx("button", { onClick: () => handleTaskReview(task.id, task.status === 'declaration_pending' ? 'declaration' : 'completion', 'approve'), disabled: actionLoading, className: "rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60", children: "Approve" }), _jsx("button", { onClick: () => handleTaskReview(task.id, task.status === 'declaration_pending' ? 'declaration' : 'completion', 'reject'), disabled: actionLoading, className: "rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60", children: "Reject" })] })] }, task.id))) }))] })] }), _jsxs("section", { className: "mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10", children: [_jsxs("div", { className: "mb-6 flex items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-xl font-semibold", children: "Today\u2019s overview" }), _jsx("p", { className: "mt-1 text-sm text-slate-400", children: "Your tasks and partner status at a glance." })] }), _jsx("button", { onClick: refreshDashboard, className: "rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700", children: "Refresh" })] }), loading ? (_jsx("p", { className: "text-slate-400", children: "Loading dashboard..." })) : error ? (_jsx("p", { className: "text-red-400", children: error })) : (_jsx("div", { className: "space-y-4", children: dashboard.map((row) => (_jsxs("div", { className: "rounded-3xl border border-slate-800 bg-slate-950 p-5", children: [_jsxs("div", { className: "mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-400", children: "User" }), _jsx("h3", { className: "text-lg font-semibold", children: row.user.username })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsxs("div", { className: "rounded-3xl bg-slate-900 px-4 py-3 text-sm", children: [_jsx("p", { className: "text-slate-400", children: "Debt" }), _jsxs("p", { className: "mt-1 text-xl font-semibold text-rose-300", children: ["$", row.outstandingDebt.toFixed(2)] })] }), row.user.id !== user.id && row.outstandingDebt > 0 && (_jsx("button", { onClick: () => handleClearDebt(row.user.id), disabled: actionLoading, className: "rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60", children: "Clear partner debt" }))] })] }), _jsx("div", { className: "grid gap-3 sm:grid-cols-2", children: Object.entries(row.counts).map(([status, value]) => (_jsxs("div", { className: "rounded-3xl border border-slate-800 bg-slate-900 p-4", children: [_jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-slate-500", children: status.replace(/_/g, ' ') }), _jsx("p", { className: "mt-2 text-2xl font-semibold", children: value })] }, status))) })] }, row.user.id))) }))] }), _jsxs("section", { className: "mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10", children: [_jsxs("div", { className: "mb-4 flex items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-xl font-semibold", children: "Debt history" }), _jsx("p", { className: "mt-1 text-sm text-slate-400", children: "Your outstanding and cleared debt entries." })] }), _jsx("button", { onClick: fetchDebtHistory, className: "rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700", children: "Refresh history" })] }), debtHistoryLoading ? (_jsx("p", { className: "text-slate-400", children: "Loading debt history..." })) : debtHistoryError ? (_jsx("p", { className: "text-red-400", children: debtHistoryError })) : debtHistory.length === 0 ? (_jsx("p", { className: "text-slate-400", children: "No debt history available." })) : (_jsx("div", { className: "space-y-4", children: debtHistory.map((debt) => (_jsxs("div", { className: "rounded-3xl border border-slate-800 bg-slate-950 p-5", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-slate-400", children: "Added" }), _jsx("p", { className: "text-lg font-semibold", children: new Date(debt.addedAt).toLocaleString() })] }), _jsxs("div", { className: "rounded-3xl bg-slate-900 px-4 py-3 text-sm", children: [_jsx("p", { className: "text-slate-400", children: "Amount" }), _jsxs("p", { className: "mt-1 text-xl font-semibold text-rose-300", children: ["$", parseFloat(debt.amount).toFixed(2)] })] })] }), _jsxs("div", { className: "mt-4 grid gap-3 sm:grid-cols-2", children: [_jsxs("div", { className: "rounded-3xl border border-slate-800 bg-slate-900 p-4", children: [_jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-slate-500", children: "Reason" }), _jsxs("p", { className: "mt-2 text-sm text-slate-300", children: ["Task ID ", debt.reason ?? 'n/a'] })] }), _jsxs("div", { className: "rounded-3xl border border-slate-800 bg-slate-900 p-4", children: [_jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-slate-500", children: "Status" }), _jsx("p", { className: "mt-2 text-sm text-slate-300", children: debt.clearedAt ? `Cleared on ${new Date(debt.clearedAt).toLocaleDateString()}` : 'Outstanding' })] })] })] }, debt.id))) }))] }), _jsxs("section", { className: "mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg shadow-slate-950/10", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Task feed" }), _jsx("p", { className: "mt-1 text-sm text-slate-400", children: "Current tasks for both users today." }), _jsxs("div", { className: "mt-6 space-y-4", children: [loading && _jsx("p", { className: "text-slate-400", children: "Loading tasks..." }), !loading && allTasks.length === 0 && (_jsx("p", { className: "text-slate-400", children: "No tasks configured for today." })), !loading && allTasks.map((task) => (_jsx(TaskCard, { task: task, currentUserId: user.id, onComplete: handleTaskComplete, onReview: handleTaskReview, onUpdate: handleUpdateTask }, task.id)))] })] })] })] }));
};
export default DashboardPage;
