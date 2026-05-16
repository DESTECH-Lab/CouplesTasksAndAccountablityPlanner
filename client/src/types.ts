export type TaskStatus =
    | 'draft'
    | 'declaration_pending'
    | 'declaration_approved'
    | 'declaration_rejected'
    | 'completion_pending_review'
    | 'completion_approved'
    | 'completion_rejected'
    | 'missed';

export type Task = {
    id: number;
    userId: number;
    date: string;
    category: string;
    description: string;
    proofNotes: string | null;
    status: TaskStatus;
    createdAt: string;
    updatedAt: string;
};

export type DashboardUser = {
    id: number;
    username: string;
    timezoneOffset: number;
};

export type DashboardRow = {
    user: DashboardUser;
    tasks: Task[];
    counts: Record<TaskStatus, number>;
    outstandingDebt: number;
};

export type DebtHistoryEntry = {
    id: number;
    userId: number;
    amount: string;
    reason: number | null;
    addedAt: string;
    clearedAt: string | null;
    clearedBy: number | null;
};

export type DashboardResponse = {
    dashboard: DashboardRow[];
};
