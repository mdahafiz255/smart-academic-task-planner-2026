const { prisma } = require("../utils/database");
const { asyncHandler } = require("../middleware/errorHandler");

function mondayOfWeek(referenceDate) {
    const d = new Date(referenceDate);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + offset);
    return d;
}

/** Parse YYYY-MM-DD as local calendar date (avoids UTC-only ISO parse shifting the week). */
function parseWeekStartParam(ymd) {
    if (!ymd || typeof ymd !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
        return null;
    }
    const [y, m, d] = ymd.split("-").map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function endOfWeek(monday) {
    const end = new Date(monday);
    end.setDate(end.getDate() + 7);
    end.setMilliseconds(end.getMilliseconds() - 1);
    return end;
}

function sameCalendarDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

/**
 * Workload by due-date: each task's estimated hours count on its due date.
 * Tasks without estimated hours count as 1h for visibility.
 */
const getWeekWorkload = asyncHandler(async (req, res) => {
    const weekStartParam = req.query.weekStart;
    const parsed = parseWeekStartParam(weekStartParam);
    const monday = parsed
        ? mondayOfWeek(parsed)
        : mondayOfWeek(new Date());
    const weekEnd = endOfWeek(monday);

    const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { weeklyCapacityHours: true },
    });
    const weeklyCapacityHours =
        user?.weeklyCapacityHours != null ? user.weeklyCapacityHours : 20;
    const dailyGuidelineHours = weeklyCapacityHours / 7;

    const tasks = await prisma.task.findMany({
        where: {
            userId: req.user.id,
            status: { not: "COMPLETED" },
            dueDate: {
                gte: monday,
                lte: weekEnd,
            },
        },
        select: {
            id: true,
            title: true,
            dueDate: true,
            estimatedHours: true,
            priority: true,
            course: { select: { code: true, name: true } },
        },
        orderBy: { dueDate: "asc" },
    });

    const days = [];
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(monday);
        dayDate.setDate(monday.getDate() + i);

        const dayTasks = tasks.filter((t) =>
            sameCalendarDay(new Date(t.dueDate), dayDate)
        );
        const hours = dayTasks.reduce((sum, t) => {
            const h =
                t.estimatedHours != null && t.estimatedHours > 0
                    ? t.estimatedHours
                    : 1;
            return sum + h;
        }, 0);

        days.push({
            date: dayDate.toISOString().split("T")[0],
            label: dayDate.toLocaleDateString("en-GB", {
                weekday: "short",
                day: "numeric",
                month: "short",
            }),
            hours: Math.round(hours * 10) / 10,
            taskCount: dayTasks.length,
            exceedsDailyGuideline: hours > dailyGuidelineHours + 0.01,
            hasDeadlineClash: dayTasks.length >= 3,
            tasks: dayTasks.map((t) => ({
                id: t.id,
                title: t.title,
                estimatedHours:
                    t.estimatedHours != null && t.estimatedHours > 0
                        ? t.estimatedHours
                        : 1,
                priority: t.priority,
                courseCode: t.course?.code || null,
            })),
        });
    }

    const totalPlannedHours =
        Math.round(days.reduce((s, d) => s + d.hours, 0) * 10) / 10;
    const isOverCapacity = totalPlannedHours > weeklyCapacityHours;

    res.status(200).json({
        success: true,
        data: {
            weekStart: monday.toISOString(),
            weekEnd: weekEnd.toISOString(),
            weeklyCapacityHours,
            dailyGuidelineHours:
                Math.round(dailyGuidelineHours * 10) / 10,
            totalPlannedHours,
            isOverCapacity,
            hoursRemaining:
                Math.round(
                    Math.max(0, weeklyCapacityHours - totalPlannedHours) * 10
                ) / 10,
            days,
        },
    });
});

module.exports = { getWeekWorkload };
