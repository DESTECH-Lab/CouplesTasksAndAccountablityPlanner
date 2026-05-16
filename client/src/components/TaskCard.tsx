import { useState } from 'react';
import { Task } from '../types';

const statusStyles: Record<string, string> = {
    draft: 'bg-slate-600 text-white',
    declaration_pending: 'bg-yellow-500 text-slate-950',
    declaration_approved: 'bg-emerald-500 text-slate-950',
    declaration_rejected: 'bg-rose-500 text-white',
    completion_pending_review: 'bg-blue-500 text-white',
    completion_approved: 'bg-emerald-700 text-white',
    completion_rejected: 'bg-orange-500 text-slate-950',
    missed: 'bg-red-600 text-white',
};

type TaskCardProps = {
    task: Task;
    currentUserId: number;
    onComplete?: (taskId: number) => void;
    onReview?: (taskId: number, type: 'declaration' | 'completion', action: 'approve' | 'reject') => void;
    onUpdate?: (taskId: number, data: { category: string; description: string; proofNotes: string }) => Promise<void>;
};

const TaskCard = ({ task, currentUserId, onComplete, onReview, onUpdate }: TaskCardProps) => {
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
        if (!onUpdate) return;
        setSaving(true);
        try {
            await onUpdate(task.id, editValues);
            setIsEditing(false);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="rounded-3xl border border-slate-700 bg-slate-950 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h3 className="font-semibold text-slate-100">{task.category}</h3>
                    <p className="mt-2 text-slate-300">{task.description}</p>
                    {task.proofNotes && <p className="mt-2 text-slate-400 text-sm">Proof: {task.proofNotes}</p>}
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusStyles[task.status] || 'bg-slate-700 text-white'}`}>
                    {task.status.replace(/_/g, ' ')}
                </span>
            </div>

            {canEdit && !isEditing && (
                <div className="mt-4 flex flex-wrap gap-2">
                    <button
                        onClick={() => setIsEditing(true)}
                        className="rounded-2xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                    >
                        Edit task
                    </button>
                </div>
            )}

            {isEditing && (
                <div className="mt-4 space-y-3 rounded-3xl border border-slate-800 bg-slate-900 p-4">
                    <label className="block">
                        <span className="text-slate-300 text-sm">Category</span>
                        <input
                            value={editValues.category}
                            onChange={(event) => setEditValues((prev) => ({ ...prev, category: event.target.value }))}
                            className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-500"
                        />
                    </label>
                    <label className="block">
                        <span className="text-slate-300 text-sm">Description</span>
                        <textarea
                            value={editValues.description}
                            onChange={(event) => setEditValues((prev) => ({ ...prev, description: event.target.value }))}
                            className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-500"
                        />
                    </label>
                    <label className="block">
                        <span className="text-slate-300 text-sm">Proof notes</span>
                        <input
                            value={editValues.proofNotes}
                            onChange={(event) => setEditValues((prev) => ({ ...prev, proofNotes: event.target.value }))}
                            className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-sky-500"
                        />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            onClick={() => setIsEditing(false)}
                            disabled={saving}
                            className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {canComplete && (
                <div className="mt-4 flex flex-wrap gap-2">
                    <button
                        onClick={() => onComplete?.(task.id)}
                        className="rounded-2xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                    >
                        {task.status === 'completion_rejected' ? 'Retry completion' : 'Mark complete'}
                    </button>
                </div>
            )}

            {pendingDeclarationReview && (
                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-sm text-slate-400">Pending partner declaration review.</span>
                    <button
                        onClick={() => onReview?.(task.id, 'declaration', 'approve')}
                        className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                        Approve
                    </button>
                    <button
                        onClick={() => onReview?.(task.id, 'declaration', 'reject')}
                        className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
                    >
                        Reject
                    </button>
                </div>
            )}

            {pendingCompletionReview && (
                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-sm text-slate-400">Pending partner completion review.</span>
                    <button
                        onClick={() => onReview?.(task.id, 'completion', 'approve')}
                        className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                    >
                        Approve
                    </button>
                    <button
                        onClick={() => onReview?.(task.id, 'completion', 'reject')}
                        className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
                    >
                        Reject
                    </button>
                </div>
            )}

            {!canComplete && !pendingDeclarationReview && !pendingCompletionReview && !isEditing && (
                <p className="mt-4 text-sm text-slate-400">Current status is {task.status.replace(/_/g, ' ')}.</p>
            )}

            <p className="mt-3 text-xs text-slate-500">Created: {new Date(task.createdAt).toLocaleTimeString()}</p>
        </div>
    );
};

export default TaskCard;
