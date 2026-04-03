"use client";

import { AppLayout } from "@/components/app-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useWeekPlanner } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Clock,
    Target,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

function mondayOf(date: Date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + offset);
    return d;
}

function addDays(d: Date, n: number) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
}

/** Local calendar YYYY-MM-DD — do not use toISOString() (UTC shifts the day). */
function formatLocalDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

export default function PlannerPage() {
    const [weekAnchor, setWeekAnchor] = useState(() => mondayOf(new Date()));
    const weekStartStr = formatLocalDate(weekAnchor);

    const { data, isLoading, isError } = useWeekPlanner(weekStartStr);
    const payload = data?.data?.data ?? data?.data;

    const chartData = useMemo(() => {
        if (!payload?.days) return [];
        return payload.days.map((d: any) => ({
            name: d.label.split(" ")[0],
            hours: d.hours,
            fullLabel: d.label,
            exceeds: d.exceedsDailyGuideline,
            clash: d.hasDeadlineClash,
        }));
    }, [payload]);

    const guideline = payload?.dailyGuidelineHours ?? 0;

    const weekEndLocal = addDays(weekAnchor, 6);
    const weekRangeLabel = `${weekAnchor.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
    })} – ${weekEndLocal.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    })}`;

    return (
        <AppLayout>
            <div className="p-6 space-y-6">
                {/* Match Tasks page: same padding, header row as TaskHeader */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-6">
                    <div className="min-w-0 flex-1">
                        <h1 className="text-3xl font-bold text-slate-900">
                            Workload planner
                        </h1>
                        <p className="text-slate-600 mt-1">
                            See estimated hours stacked by{" "}
                            <strong>due date</strong> for this week, compared to
                            your weekly study capacity. Set capacity in{" "}
                            <Link
                                href="/settings"
                                className="text-primary font-medium underline"
                            >
                                Settings
                            </Link>
                            .
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pt-1">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                                setWeekAnchor(addDays(weekAnchor, -7))
                            }
                            aria-label="Previous week"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm font-medium text-slate-700 px-1 min-w-[160px] text-center">
                            {weekRangeLabel}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                                setWeekAnchor(addDays(weekAnchor, 7))
                            }
                            aria-label="Next week"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() =>
                                setWeekAnchor(mondayOf(new Date()))
                            }
                        >
                            This week
                        </Button>
                    </div>
                </div>

                {isLoading && (
                    <div className="text-slate-500">Loading planner…</div>
                )}
                {isError && (
                    <Card className="border-red-200 bg-red-50">
                        <CardContent className="pt-6">
                            Could not load planner. Is the API running?
                        </CardContent>
                    </Card>
                )}

                {payload && (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                                        <Target className="h-4 w-4" />
                                        Weekly capacity
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-bold">
                                        {payload.weeklyCapacityHours}h
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        ~{payload.dailyGuidelineHours}h / day
                                        guideline
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        Planned (due this week)
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-bold">
                                        {payload.totalPlannedHours}h
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Non-completed tasks only
                                    </p>
                                </CardContent>
                            </Card>
                            <Card
                                className={cn(
                                    payload.isOverCapacity &&
                                        "border-amber-400 bg-amber-50"
                                )}
                            >
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-500">
                                        Headroom
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p
                                        className={cn(
                                            "text-2xl font-bold",
                                            payload.isOverCapacity &&
                                                "text-amber-800"
                                        )}
                                    >
                                        {payload.isOverCapacity
                                            ? `-${(payload.totalPlannedHours - payload.weeklyCapacityHours).toFixed(1)}h`
                                            : `${payload.hoursRemaining}h`}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {payload.isOverCapacity
                                            ? "Over capacity — reschedule or extend timeline"
                                            : "Under weekly target"}
                                    </p>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-500">
                                        Tips
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm text-slate-600">
                                    Add <strong>estimated hours</strong> on
                                    tasks for accuracy. Tasks without an
                                    estimate count as 1h.
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Hours by due date</CardTitle>
                                <CardDescription>
                                    Bar height = sum of estimated hours for
                                    tasks due that day. Orange = above daily
                                    guideline.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={chartData}
                                        margin={{
                                            top: 16,
                                            right: 16,
                                            left: 0,
                                            bottom: 8,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            className="stroke-slate-200"
                                        />
                                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                        <YAxis
                                            tick={{ fontSize: 12 }}
                                            unit="h"
                                        />
                                        <Tooltip
                                            formatter={(v: number) => [`${v}h`, "Planned"]}
                                            labelFormatter={(_, items: any) =>
                                                items?.[0]?.payload?.fullLabel ??
                                                ""
                                            }
                                        />
                                        <ReferenceLine
                                            y={guideline}
                                            stroke="#94a3b8"
                                            strokeDasharray="4 4"
                                            label={{
                                                value: "Daily guideline",
                                                position: "insideTopRight",
                                                fill: "#64748b",
                                                fontSize: 11,
                                            }}
                                        />
                                        <Bar
                                            dataKey="hours"
                                            radius={[4, 4, 0, 0]}
                                            maxBarSize={48}
                                        >
                                            {chartData.map((entry: any, i: number) => (
                                                <Cell
                                                    key={i}
                                                    fill={
                                                        entry.exceeds
                                                            ? "#f59e0b"
                                                            : "#3b82f6"
                                                    }
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Day-by-day</CardTitle>
                                <CardDescription>
                                    &quot;Clash&quot; = 3+ deadlines same day.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {payload.days.map((day: any) => (
                                    <div
                                        key={day.date}
                                        className={cn(
                                            "rounded-xl border p-4",
                                            day.hasDeadlineClash &&
                                                "border-red-200 bg-red-50/50",
                                            day.exceedsDailyGuideline &&
                                                !day.hasDeadlineClash &&
                                                "border-amber-200 bg-amber-50/30"
                                        )}
                                    >
                                        <div className="flex flex-wrap items-center gap-2 justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-slate-900">
                                                    {day.label}
                                                </span>
                                                <Badge variant="secondary">
                                                    {day.hours}h
                                                </Badge>
                                                {day.hasDeadlineClash && (
                                                    <Badge
                                                        variant="destructive"
                                                        className="gap-1"
                                                    >
                                                        <AlertTriangle className="h-3 w-3" />
                                                        Deadline clash
                                                    </Badge>
                                                )}
                                                {day.exceedsDailyGuideline &&
                                                    !day.hasDeadlineClash && (
                                                        <Badge className="bg-amber-600">
                                                            Heavy day
                                                        </Badge>
                                                    )}
                                            </div>
                                            <span className="text-sm text-slate-500">
                                                {day.taskCount} task
                                                {day.taskCount !== 1
                                                    ? "s"
                                                    : ""}
                                            </span>
                                        </div>
                                        {day.tasks?.length > 0 && (
                                            <ul className="mt-3 space-y-1 text-sm text-slate-700">
                                                {day.tasks.map((t: any) => (
                                                    <li
                                                        key={t.id}
                                                        className="flex flex-wrap gap-2"
                                                    >
                                                        <span>{t.title}</span>
                                                        <span className="text-slate-500">
                                                            ({t.estimatedHours}
                                                            h)
                                                        </span>
                                                        {t.courseCode && (
                                                            <Badge variant="outline">
                                                                {t.courseCode}
                                                            </Badge>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
