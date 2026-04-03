"use client";

import { ErrorMessage, Field, Form, Formik } from "formik";
import { BookOpen, FileText, FlaskConical, Loader2 } from "lucide-react";
import { useState } from "react";
import * as Yup from "yup";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
    useApplyAssessmentTemplate,
    useCategories,
    useCourses,
    useCreateTask,
    useTask,
    useUpdateTask,
} from "@/hooks/use-api";
import { Category, Course } from "@/types/task";

const taskSchema = Yup.object().shape({
    title: Yup.string()
        .min(1, "Title is required")
        .max(100, "Title too long")
        .required("Title is required"),
    description: Yup.string().optional(),
    dueDate: Yup.date()
        .required("Due date is required")
        .min(new Date(), "Due date cannot be in the past"),
    priority: Yup.string()
        .oneOf(["LOW", "MEDIUM", "HIGH"], "Invalid priority")
        .required("Priority is required"),
    status: Yup.string()
        .oneOf(["PENDING", "IN_PROGRESS", "COMPLETED"], "Invalid status")
        .required("Status is required"),
    categoryId: Yup.string().optional(),
    courseId: Yup.string().optional(),
    estimatedHours: Yup.number()
        .min(0, "Estimated hours must be 0 or greater")
        .optional(),
});

type TaskFormData = {
    title: string;
    description?: string;
    dueDate: Date;
    priority: "LOW" | "MEDIUM" | "HIGH";
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    categoryId?: string;
    courseId?: string;
    estimatedHours?: number;
};

interface TaskDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    task?: any; // For editing existing task
    preSelectedStatus?: string | null; // For pre-selecting status when creating new task
}

export function TaskDialog({
    open,
    onOpenChange,
    task,
    preSelectedStatus,
}: TaskDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [replaceTemplateSubtasks, setReplaceTemplateSubtasks] =
        useState(false);
    const isEditing = !!task;

    const { data: taskDetailRes } = useTask(task?.id ?? "", {
        enabled: open && !!task?.id && isEditing,
    });
    const detailedTask =
        taskDetailRes?.data?.data?.task ??
        taskDetailRes?.data?.task ??
        task;
    const templateMutation = useApplyAssessmentTemplate();

    // Fetch data for dropdowns
    const { data: categoriesData } = useCategories();
    const { data: coursesData } = useCourses();

    const categories: Category[] =
        categoriesData?.data?.data?.categories ||
        categoriesData?.data?.categories ||
        [];
    const courses: Course[] =
        coursesData?.data?.data?.courses || coursesData?.data?.courses || [];

    // Mutations
    const createTaskMutation = useCreateTask();
    const updateTaskMutation = useUpdateTask();

    const initialValues: TaskFormData = {
        title: task?.title || "",
        description: task?.description || "",
        dueDate: task?.dueDate ? new Date(task.dueDate) : new Date(),
        priority: task?.priority || "MEDIUM",
        status: task?.status || preSelectedStatus || "PENDING",
        categoryId: task?.categoryId || "none",
        courseId: task?.courseId || "none",
        estimatedHours: task?.estimatedHours || 0,
    };

    const handleSubmit = async (
        values: TaskFormData,
        { setSubmitting, resetForm }: any
    ) => {
        setIsSubmitting(true);
        try {
            // Convert "none" values to undefined for the API
            const submitData = {
                ...values,
                categoryId:
                    values.categoryId === "none"
                        ? undefined
                        : values.categoryId,
                courseId:
                    values.courseId === "none" ? undefined : values.courseId,
            };

            if (isEditing) {
                await updateTaskMutation.mutateAsync({
                    id: task.id,
                    data: submitData,
                });
            } else {
                await createTaskMutation.mutateAsync(submitData);
            }
            onOpenChange(false);
            resetForm();
        } catch (error) {
            // Error is handled by the mutation hook
        } finally {
            setIsSubmitting(false);
            setSubmitting(false);
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            // Reset form when closing
        }
        onOpenChange(newOpen);
    };

    const showTemplateColumn = isEditing && task?.dueDate;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                className={
                    "left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] " +
                    "w-[min(96vw,1180px)] max-w-none min-h-[min(640px,88vh)] max-h-[92vh] flex flex-col " +
                    "gap-0 overflow-hidden p-0 sm:rounded-xl shadow-xl"
                }
            >
                <DialogHeader className="px-6 pt-6 pb-4 pr-14 border-b border-slate-100 shrink-0 text-left bg-slate-50/50">
                    <DialogTitle className="text-xl">
                        {isEditing ? "Edit Task" : "Create New Task"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-600">
                        {isEditing
                            ? "Task details on the left — assessment templates and milestones on the right."
                            : "Add your task below. You can attach category, course, and time estimates."}
                    </DialogDescription>
                </DialogHeader>

                <Formik
                    initialValues={initialValues}
                    validationSchema={taskSchema}
                    onSubmit={handleSubmit}
                    validateOnChange={false}
                    validateOnBlur={true}
                    enableReinitialize
                >
                    {({
                        values,
                        errors,
                        touched,
                        handleChange,
                        handleBlur,
                        setFieldValue,
                        isSubmitting,
                    }) => (
                        <Form className="flex flex-col flex-1 min-h-0">
                            <div
                                className={
                                    showTemplateColumn
                                        ? "flex flex-col lg:flex-row flex-1 min-h-[520px] lg:min-h-[560px] overflow-hidden"
                                        : "flex-1 min-h-[480px] overflow-y-auto"
                                }
                            >
                                {/* Main form */}
                                <div
                                    className={
                                        "px-6 py-5 space-y-4 min-w-0 flex flex-col " +
                                        (showTemplateColumn
                                            ? "lg:flex-1 lg:overflow-y-auto lg:min-h-0"
                                            : "")
                                    }
                                >
                                    <div className="grid grid-cols-1 gap-4 flex-1 min-h-0">
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="title"
                                                className="text-sm font-medium"
                                            >
                                                Title *
                                            </label>
                                            <Field
                                                as={Input}
                                                id="title"
                                                name="title"
                                                placeholder="Task title"
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                className={
                                                    errors.title &&
                                                    touched.title
                                                        ? "border-red-500"
                                                        : ""
                                                }
                                            />
                                            <ErrorMessage
                                                name="title"
                                                component="p"
                                                className="text-sm text-red-500"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label
                                                htmlFor="description"
                                                className="text-sm font-medium text-slate-700"
                                            >
                                                Description
                                            </label>
                                            <Field
                                                as={Textarea}
                                                id="description"
                                                name="description"
                                                placeholder="Notes, brief, or instructions for this task…"
                                                rows={5}
                                                className={`min-h-[100px] resize-y text-sm leading-relaxed ${
                                                    errors.description &&
                                                    touched.description
                                                        ? "border-red-500"
                                                        : ""
                                                }`}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                            />
                                        </div>

                                        {/* Row: Due date | Priority */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 gap-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-slate-700">
                                                    Due date *
                                                </label>
                                                <DatePicker
                                                    date={values.dueDate}
                                                    onDateChange={(date) =>
                                                        setFieldValue(
                                                            "dueDate",
                                                            date
                                                        )
                                                    }
                                                    fullWidth={true}
                                                    className={
                                                        errors.dueDate &&
                                                        touched.dueDate
                                                            ? "border-red-500"
                                                            : ""
                                                    }
                                                />
                                                <ErrorMessage
                                                    name="dueDate"
                                                    component="p"
                                                    className="text-sm text-red-500"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-slate-700">
                                                    Priority *
                                                </label>
                                                <Select
                                                    value={values.priority}
                                                    onValueChange={(v) =>
                                                        setFieldValue(
                                                            "priority",
                                                            v
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger
                                                        className={
                                                            errors.priority &&
                                                            touched.priority
                                                                ? "border-red-500"
                                                                : ""
                                                        }
                                                    >
                                                        <SelectValue placeholder="Priority" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="LOW">
                                                            Low
                                                        </SelectItem>
                                                        <SelectItem value="MEDIUM">
                                                            Medium
                                                        </SelectItem>
                                                        <SelectItem value="HIGH">
                                                            High
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        {/* Row: Status | Est. hours */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-slate-700">
                                                    Status *
                                                </label>
                                                <Select
                                                    value={values.status}
                                                    onValueChange={(v) =>
                                                        setFieldValue(
                                                            "status",
                                                            v
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger
                                                        className={
                                                            errors.status &&
                                                            touched.status
                                                                ? "border-red-500"
                                                                : ""
                                                        }
                                                    >
                                                        <SelectValue placeholder="Status" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="PENDING">
                                                            Pending
                                                        </SelectItem>
                                                        <SelectItem value="IN_PROGRESS">
                                                            In progress
                                                        </SelectItem>
                                                        <SelectItem value="COMPLETED">
                                                            Completed
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <label
                                                    htmlFor="estimatedHours"
                                                    className="text-sm font-medium text-slate-700"
                                                >
                                                    Est. hours
                                                </label>
                                                <Field
                                                    as={Input}
                                                    id="estimatedHours"
                                                    name="estimatedHours"
                                                    type="number"
                                                    placeholder="0"
                                                    onChange={(e: any) =>
                                                        setFieldValue(
                                                            "estimatedHours",
                                                            e.target.value
                                                                ? parseFloat(
                                                                      e.target
                                                                          .value
                                                                  )
                                                                : 0
                                                        )
                                                    }
                                                    onBlur={handleBlur}
                                                />
                                            </div>
                                        </div>

                                        {/* Row: Category | Course */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-slate-700">
                                                    Category
                                                </label>
                                                <Select
                                                    value={values.categoryId}
                                                    onValueChange={(v) =>
                                                        setFieldValue(
                                                            "categoryId",
                                                            v
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Category" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="none">
                                                            None
                                                        </SelectItem>
                                                        {categories.map(
                                                            (c: Category) => (
                                                                <SelectItem
                                                                    key={c.id}
                                                                    value={
                                                                        c.id
                                                                    }
                                                                >
                                                                    {c.name}
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-slate-700">
                                                    Course
                                                </label>
                                                <Select
                                                    value={values.courseId}
                                                    onValueChange={(v) =>
                                                        setFieldValue(
                                                            "courseId",
                                                            v
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Course" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="none">
                                                            None
                                                        </SelectItem>
                                                        {courses.map(
                                                            (course: Course) => (
                                                                <SelectItem
                                                                    key={
                                                                        course.id
                                                                    }
                                                                    value={
                                                                        course.id
                                                                    }
                                                                >
                                                                    {
                                                                        course.name
                                                                    }
                                                                </SelectItem>
                                                            )
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mobile: templates below form */}
                                    {showTemplateColumn && (
                                        <div className="lg:hidden rounded-lg border border-violet-200 bg-violet-50/80 p-3 space-y-2 mt-3">
                                            <TemplatePanelContent
                                                task={task}
                                                detailedTask={detailedTask}
                                                replaceTemplateSubtasks={
                                                    replaceTemplateSubtasks
                                                }
                                                setReplaceTemplateSubtasks={
                                                    setReplaceTemplateSubtasks
                                                }
                                                templateMutation={
                                                    templateMutation
                                                }
                                            />
                                        </div>
                                    )}
                                </div>

                                {showTemplateColumn && (
                                    <aside className="hidden lg:flex lg:flex-col w-full lg:w-[400px] xl:w-[420px] shrink-0 border-t lg:border-t-0 lg:border-l border-violet-200/80 bg-gradient-to-b from-violet-50/90 to-violet-100/40 min-h-[560px] max-h-[calc(92vh-8rem)] overflow-y-auto">
                                        <div className="p-5 space-y-4 flex flex-col flex-1 min-h-0">
                                            <TemplatePanelContent
                                                task={task}
                                                detailedTask={detailedTask}
                                                replaceTemplateSubtasks={
                                                    replaceTemplateSubtasks
                                                }
                                                setReplaceTemplateSubtasks={
                                                    setReplaceTemplateSubtasks
                                                }
                                                templateMutation={
                                                    templateMutation
                                                }
                                            />
                                        </div>
                                    </aside>
                                )}
                            </div>

                            <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 shrink-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => handleOpenChange(false)}
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    {isEditing ? "Update Task" : "Create Task"}
                                </Button>
                            </DialogFooter>
                        </Form>
                    )}
                </Formik>
            </DialogContent>
        </Dialog>
    );
}

function TemplatePanelContent({
    task,
    detailedTask,
    replaceTemplateSubtasks,
    setReplaceTemplateSubtasks,
    templateMutation,
}: {
    task: any;
    detailedTask: any;
    replaceTemplateSubtasks: boolean;
    setReplaceTemplateSubtasks: (v: boolean) => void;
    templateMutation: ReturnType<typeof useApplyAssessmentTemplate>;
}) {
    const subtasks = [...(detailedTask?.subtasks ?? [])].sort(
        (a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)
    );
    return (
        <>
            <div>
                <h4 className="text-sm font-semibold text-violet-900 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 shrink-0" />
                    Assessment templates
                </h4>
                <p className="text-xs text-violet-800 mt-1 leading-snug">
                    Milestones count <strong>back</strong> from the due date.
                </p>
            </div>
            <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                    type="checkbox"
                    checked={replaceTemplateSubtasks}
                    onChange={(e) =>
                        setReplaceTemplateSubtasks(e.target.checked)
                    }
                    className="rounded border-slate-300 mt-0.5"
                />
                Replace existing subtasks
            </label>
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="bg-white border-violet-300 text-xs h-8"
                    disabled={templateMutation.isPending}
                    onClick={() =>
                        templateMutation.mutate({
                            taskId: task.id,
                            template: "ESSAY",
                            replaceExisting: replaceTemplateSubtasks,
                        })
                    }
                >
                    <FileText className="h-3.5 w-3.5 mr-1" />
                    Essay
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="bg-white border-violet-300 text-xs h-8"
                    disabled={templateMutation.isPending}
                    onClick={() =>
                        templateMutation.mutate({
                            taskId: task.id,
                            template: "EXAM_PREP",
                            replaceExisting: replaceTemplateSubtasks,
                        })
                    }
                >
                    Exam prep
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="bg-white border-violet-300 text-xs h-8"
                    disabled={templateMutation.isPending}
                    onClick={() =>
                        templateMutation.mutate({
                            taskId: task.id,
                            template: "LAB_REPORT",
                            replaceExisting: replaceTemplateSubtasks,
                        })
                    }
                >
                    <FlaskConical className="h-3.5 w-3.5 mr-1" />
                    Lab report
                </Button>
            </div>
            <div className="border-t border-violet-200 pt-3 flex-1 flex flex-col min-h-[200px]">
                <p className="text-xs font-semibold text-slate-700 mb-2">
                    Milestones{" "}
                    {subtasks.length > 0 ? `(${subtasks.length})` : ""}
                </p>
                {subtasks.length === 0 ? (
                    <div className="flex-1 rounded-lg border border-dashed border-violet-200 bg-white/50 flex items-center justify-center px-4 py-8 text-center text-xs text-violet-700/80">
                        Apply a template above to add dated steps, or manage
                        subtasks in Task details.
                    </div>
                ) : (
                    <ul className="grid grid-cols-1 gap-2 text-xs text-slate-600 flex-1 content-start">
                        {subtasks.map((st: any) => (
                            <li
                                key={st.id}
                                className="flex flex-col gap-1 border border-violet-100 rounded-lg px-3 py-2.5 bg-white/90 shadow-sm"
                            >
                                <span className="font-medium text-slate-800 leading-snug">
                                    {st.title}
                                </span>
                                {st.suggestedDueDate && (
                                    <span className="text-violet-700 tabular-nums text-[11px]">
                                        Target:{" "}
                                        {new Date(
                                            st.suggestedDueDate
                                        ).toLocaleDateString("en-GB", {
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                        })}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
