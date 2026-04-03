"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    useCreateSubtask,
    useDeleteSubtask,
    useTask,
    useToggleSubtaskDone,
} from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import {
    BookOpen,
    Calendar,
    CheckCircle2,
    Circle,
    Clock,
    FileText,
    Loader2,
    Pencil,
    Plus,
    Tag,
    Trash2,
} from "lucide-react";
import { useState } from "react";

const priorityStyles: Record<string, string> = {
    HIGH: "from-red-600 to-rose-700",
    MEDIUM: "from-violet-600 to-purple-700",
    LOW: "from-blue-600 to-indigo-700",
    URGENT: "from-red-700 to-red-900",
};

export function TaskDetailModal({
    taskId,
    open,
    onOpenChange,
    onEditTask,
}: {
    taskId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onEditTask: (task: any) => void;
}) {
    const [newTitle, setNewTitle] = useState("");
    const [togglingId, setTogglingId] = useState<string | null>(null);

    const { data, isLoading, isError } = useTask(taskId || "", {
        enabled: open && !!taskId,
    });
    const task =
        data?.data?.data?.task ?? data?.data?.task ?? null;

    const createSub = useCreateSubtask();
    const toggleSub = useToggleSubtaskDone();
    const deleteSub = useDeleteSubtask();

    const subtasks = [...(task?.subtasks ?? [])].sort(
        (a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)
    );
    const doneCount = subtasks.filter(
        (s: any) => s.status === "COMPLETED"
    ).length;
    const total = subtasks.length;
    const progressPct = total ? Math.round((doneCount / total) * 100) : 0;

    const handleAddSubtask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!taskId || !newTitle.trim()) return;
        await createSub.mutateAsync({
            taskId,
            title: newTitle.trim(),
        });
        setNewTitle("");
    };

    const handleToggle = async (subtaskId: string, currentlyDone: boolean) => {
        if (!taskId) return;
        setTogglingId(subtaskId);
        try {
            await toggleSub.mutateAsync({
                taskId,
                subtaskId,
                markDone: !currentlyDone,
            });
        } finally {
            setTogglingId(null);
        }
    };

    const headerGradient =
        priorityStyles[task?.priority || ""] ||
        "from-slate-700 to-slate-900";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    "max-w-4xl w-[calc(100vw-1.5rem)] sm:w-full p-0 gap-0 overflow-hidden",
                    "max-h-[min(90vh,900px)] flex flex-col border-0 shadow-2xl rounded-2xl"
                )}
                aria-describedby={undefined}
            >
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-24 px-8 bg-slate-50">
                        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                        <p className="text-slate-600">Loading task…</p>
                    </div>
                ) : isError || !task ? (
                    <div className="flex flex-col items-center justify-center py-24 px-8 bg-slate-50">
                        <p className="text-slate-600 mb-4">
                            Could not load this task.
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Close
                        </Button>
                    </div>
                ) : (
                    <>
                        <div
                            className={cn(
                                "relative px-6 sm:px-8 pt-8 pb-10 text-white bg-gradient-to-br",
                                headerGradient
                            )}
                        >
                            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
                            <DialogHeader className="relative text-left space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <DialogTitle className="text-2xl sm:text-3xl font-bold text-white leading-tight pr-8">
                                        {task.title}
                                    </DialogTitle>
                                    <Badge
                                        className="bg-white/20 text-white border-0 hover:bg-white/30 shrink-0"
                                        variant="secondary"
                                    >
                                        {task.status?.replace("_", " ")}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge className="bg-white/25 text-white border-0">
                                        {task.priority} priority
                                    </Badge>
                                    {task.course && (
                                        <Badge className="bg-white/20 text-white border-0 gap-1">
                                            <BookOpen className="h-3 w-3" />
                                            {task.course.code || task.course.name}
                                        </Badge>
                                    )}
                                </div>
                            </DialogHeader>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-8 bg-gradient-to-b from-slate-50/80 to-white">
                            <div className="grid sm:grid-cols-2 gap-6">
                                <div className="flex items-start gap-3 rounded-xl bg-white border border-slate-200/80 p-4 shadow-sm">
                                    <Calendar className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Due date
                                        </p>
                                        <p className="text-slate-900 font-medium">
                                            {task.dueDate
                                                ? new Date(
                                                      task.dueDate
                                                  ).toLocaleDateString(
                                                      "en-GB",
                                                      {
                                                          weekday: "long",
                                                          day: "numeric",
                                                          month: "long",
                                                          year: "numeric",
                                                      }
                                                  )
                                                : "—"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 rounded-xl bg-white border border-slate-200/80 p-4 shadow-sm">
                                    <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Estimated time
                                        </p>
                                        <p className="text-slate-900 font-medium">
                                            {task.estimatedHours != null &&
                                            task.estimatedHours > 0
                                                ? `${task.estimatedHours} hours`
                                                : "Not set"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {task.description && (
                                <div className="rounded-xl bg-white border border-slate-200/80 p-5 shadow-sm">
                                    <div className="flex items-center gap-2 text-slate-700 font-semibold mb-2">
                                        <FileText className="h-4 w-4 text-primary" />
                                        Description
                                    </div>
                                    <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                                        {task.description}
                                    </p>
                                </div>
                            )}

                            {task.category && (
                                <div className="flex items-center gap-2 text-sm">
                                    <Tag className="h-4 w-4 text-slate-400" />
                                    <span
                                        className="px-3 py-1 rounded-full text-white text-xs font-semibold"
                                        style={{
                                            backgroundColor:
                                                task.category.color,
                                        }}
                                    >
                                        {task.category.name}
                                    </span>
                                </div>
                            )}

                            <div className="rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden">
                                <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/80">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="font-bold text-slate-900 text-lg">
                                                Subtasks
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                {total === 0
                                                    ? "Break this task into steps"
                                                    : `${doneCount} of ${total} completed`}
                                            </p>
                                        </div>
                                        {total > 0 && (
                                            <div className="flex items-center gap-3 min-w-[140px] flex-1 sm:flex-none sm:max-w-xs">
                                                <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                                                        style={{
                                                            width: `${progressPct}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-sm font-semibold text-slate-600 tabular-nums">
                                                    {progressPct}%
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <ul className="divide-y divide-slate-100 max-h-[280px] overflow-y-auto">
                                    {subtasks.length === 0 ? (
                                        <li className="px-5 py-10 text-center text-slate-500 text-sm">
                                            No subtasks yet. Add steps below.
                                        </li>
                                    ) : (
                                        subtasks.map((st: any) => {
                                            const done =
                                                st.status === "COMPLETED";
                                            const busy = togglingId === st.id;
                                            return (
                                                <li
                                                    key={st.id}
                                                    className={cn(
                                                        "flex items-start gap-3 px-4 py-3.5 hover:bg-slate-50/80 transition-colors",
                                                        done && "bg-emerald-50/40"
                                                    )}
                                                >
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            handleToggle(
                                                                st.id,
                                                                done
                                                            )
                                                        }
                                                        className={cn(
                                                            "mt-0.5 shrink-0 rounded-full p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/50",
                                                            busy &&
                                                                "opacity-50 pointer-events-none"
                                                        )}
                                                        aria-label={
                                                            done
                                                                ? "Mark not done"
                                                                : "Mark done"
                                                        }
                                                    >
                                                        {done ? (
                                                            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                                                        ) : (
                                                            <Circle className="h-6 w-6 text-slate-300 hover:text-slate-400" />
                                                        )}
                                                    </button>
                                                    <div className="min-w-0 flex-1">
                                                        <p
                                                            className={cn(
                                                                "font-medium text-slate-900",
                                                                done &&
                                                                    "line-through text-slate-500"
                                                            )}
                                                        >
                                                            {st.title}
                                                        </p>
                                                        {st.description && (
                                                            <p className="text-xs text-slate-500 mt-0.5">
                                                                {st.description}
                                                            </p>
                                                        )}
                                                        {st.suggestedDueDate && (
                                                            <p className="text-xs text-violet-600 mt-1">
                                                                Target:{" "}
                                                                {new Date(
                                                                    st.suggestedDueDate
                                                                ).toLocaleDateString(
                                                                    "en-GB",
                                                                    {
                                                                        day: "numeric",
                                                                        month: "short",
                                                                    }
                                                                )}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="shrink-0 h-8 w-8 text-slate-400 hover:text-red-600"
                                                        onClick={() =>
                                                            task.id &&
                                                            deleteSub.mutate({
                                                                taskId: task.id,
                                                                subtaskId:
                                                                    st.id,
                                                            })
                                                        }
                                                        disabled={
                                                            deleteSub.isPending
                                                        }
                                                        aria-label="Remove subtask"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </li>
                                            );
                                        })
                                    )}
                                </ul>

                                <form
                                    onSubmit={handleAddSubtask}
                                    className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-2"
                                >
                                    <Input
                                        placeholder="Add a subtask…"
                                        value={newTitle}
                                        onChange={(e) =>
                                            setNewTitle(e.target.value)
                                        }
                                        className="flex-1 bg-white"
                                        maxLength={200}
                                    />
                                    <Button
                                        type="submit"
                                        disabled={
                                            !newTitle.trim() ||
                                            createSub.isPending
                                        }
                                        className="shrink-0"
                                    >
                                        {createSub.isPending ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <>
                                                <Plus className="h-4 w-4 mr-2" />
                                                Add
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </div>

                            <div className="flex flex-wrap gap-3 pb-2">
                                <Button
                                    variant="default"
                                    className="gap-2"
                                    onClick={() => {
                                        onOpenChange(false);
                                        onEditTask(task);
                                    }}
                                >
                                    <Pencil className="h-4 w-4" />
                                    Edit task
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
