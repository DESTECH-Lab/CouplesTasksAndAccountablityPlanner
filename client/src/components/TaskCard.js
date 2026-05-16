import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
const statusStyles = {
    draft: 'bg-slate-600 text-white',
    declaration_pending: 'bg-yellow-500 text-slate-950',
    declaration_approved: 'bg-emerald-500 text-slate-950',
    declaration_rejected: 'bg-rose-500 text-white',
    completion_pending_review: 'bg-blue-500 text-white',
    completion_approved: 'bg-emerald-700 text-white',
    completion_rejected: 'bg-orange-500 text-slate-950',
    missed: 'bg-red-600 text-white',
};
const TaskCard = ({ task, currentUserId, onComplete, onReview, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValues, setEditValues] = useState({
        category: task.category,
        description: task.description,
        proofNotes: task.proofNotes || '',
    });
    const [saving, setSaving] = useState(false);
    const isOwner = task.userId === currentUserId;
    const canComplete = isOwner && ['declaration_approved', 'completion_rejected'].includes(task.status);
    const canEdit = isOwner && ['draft', 'declaration_pending'].includes(task.status);
    const pendingDeclarationReview = !isOwner && task.status === 'declaration_pending';
    const pendingCompletionReview = !isOwner && task.status === 'completion_pending_review';
    const handleSave = async () => {
        if (!onUpdate)
            return;
        setSaving(true);
        try {
            await onUpdate(task.id, editValues);
            setIsEditing(false);
        }
        finally {
            setSaving(false);
        }
    };
    return (_jsxs("div", { className: "rounded-3xl border border-slate-700 bg-slate-950 p-4 shadow-sm", children: [_jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-slate-100", children: task.category }), _jsx("p", { className: "mt-2 text-slate-300", children: task.description }), task.proofNotes && _jsxs("p", { className: "mt-2 text-slate-400 text-sm", children: ["Proof: ", task.proofNotes] })] }), _jsx("span", { className: `rounded-full px-3 py-1 text-sm font-semibold ${statusStyles[task.status] || 'bg-slate-700 text-white'}`, children: task.status.replace(/_/g, ' ') })] }), canEdit && !isEditing && (_jsx("div", { className: "mt-4 flex flex-wrap gap-2", children: _jsx("button", { onClick: () => setIsEditing(true), className: "rounded-2xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400", children: "Edit task" }) })), isEditing && (_jsxs("div", { className: "mt-4 space-y-3 rounded-3xl border border-slate-800 bg-slate-900 p-4", children: [_jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300 text-sm", children: "Category" }), _jsx("input", { value: editValues.category, onChange: (event) => setEditValues((prev) => ({ ...prev, category: event.target.value })), className: "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-500" })] }), _jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300 text-sm", children: "Description" }), _jsx("textarea", { value: editValues.description, onChange: (event) => setEditValues((prev) => ({ ...prev, description: event.target.value })), className: "mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-500" })] }), _jsxs("label", { className: "block", children: [_jsx("span", { className: "text-slate-300 text-sm", children: "Proof notes" }), _jsx("input", { value: editValues.proofNotes, onChange: (event) => setEditValues((prev) => ({ ...prev, proofNotes: event.target.value })), className: "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-500" })] }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx("button", { onClick: handleSave, disabled: saving, className: "rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60", children: saving ? 'Saving...' : 'Save' }), _jsx("button", { onClick: () => setIsEditing(false), disabled: saving, className: "rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60", children: "Cancel" })] })] })), canComplete && (_jsx("div", { className: "mt-4 flex flex-wrap gap-2", children: _jsx("button", { onClick: () => onComplete?.(task.id), className: "rounded-2xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400", children: task.status === 'completion_rejected' ? 'Retry completion' : 'Mark complete' }) })), pendingDeclarationReview && (_jsxs("div", { className: "mt-4 flex flex-wrap gap-2", children: [_jsx("span", { className: "text-sm text-slate-400", children: "Pending partner declaration review." }), _jsx("button", { onClick: () => onReview?.(task.id, 'declaration', 'approve'), className: "rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400", children: "Approve" }), _jsx("button", { onClick: () => onReview?.(task.id, 'declaration', 'reject'), className: "rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400", children: "Reject" })] })), pendingCompletionReview && (_jsxs("div", { className: "mt-4 flex flex-wrap gap-2", children: [_jsx("span", { className: "text-sm text-slate-400", children: "Pending partner completion review." }), _jsx("button", { onClick: () => onReview?.(task.id, 'completion', 'approve'), className: "rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400", children: "Approve" }), _jsx("button", { onClick: () => onReview?.(task.id, 'completion', 'reject'), className: "rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400", children: "Reject" })] })), !canComplete && !pendingDeclarationReview && !pendingCompletionReview && !isEditing && (_jsxs("p", { className: "mt-4 text-sm text-slate-400", children: ["Current status is ", task.status.replace(/_/g, ' '), "."] })), _jsxs("p", { className: "mt-3 text-xs text-slate-500", children: ["Created: ", new Date(task.createdAt).toLocaleTimeString()] })] }));
};
export default TaskCard;
