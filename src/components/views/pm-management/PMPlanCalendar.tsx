import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ChangeEvent,
    type FormEvent,
    type MouseEvent,
    type CSSProperties,
} from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type {
    CalendarSchedule,
    Employee,
    Equipment,
    EquipmentGroup,
    PmExecution,
    PmPlan,
    PmScheduleStatusHistory,
    PmScheduleStatus,
} from "@/api/pm-management/types";
import "@/customize-styles/pm_plan_calendar.css";

type StatusFilter = "ALL" | string;
type PlanningView = "CALENDAR" | "SCHEDULE_LIST" | "MY_TASKS";
type ScheduleModalMode = "CREATE" | "EDIT" | null;
type ExecutionResultCode = "PASS" | "FAIL" | "NEED_REPAIR";

interface CalendarCell {
    day: number;
    date: string;
}

interface ScheduleForm {
    date: string;
    pmPlanId: string;
    equipmentId: string;
    assignedEmployeeId: string;
    remark: string;
}

interface ExecutionForm {
    actualDate: string;
    resultCode: ExecutionResultCode;
    actualCost: string;
    resultNote: string;
}

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
] as const;

const GROUP_PALETTE = [
    { color: "#28765d", background: "#e9f6ef" },
    { color: "#315f9a", background: "#eaf1fb" },
    { color: "#9a6c19", background: "#fff4df" },
    { color: "#7650a8", background: "#f2ecfa" },
    { color: "#a04d68", background: "#faedf2" },
];

const pad = (value: number): string => String(value).padStart(2, "0");
const toDateKey = (year: number, monthIndex: number, day: number): string =>
    `${year}-${pad(monthIndex + 1)}-${pad(day)}`;

function toCssSlug(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";
}

function buildCalendarDays(year: number, monthIndex: number): (CalendarCell | null)[] {
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
    return Array.from({ length: totalCells }, (_, index) => {
        const dayNumber = index - firstDay + 1;
        if (dayNumber < 1 || dayNumber > daysInMonth) return null;
        return { day: dayNumber, date: toDateKey(year, monthIndex, dayNumber) };
    });
}

function formatDate(date: string): string {
    if (!date) return "-";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB");
}

function getCurrentDateKey(): string {
    const now = new Date();
    return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}


function getGroupStyle(code: string, groups: EquipmentGroup[]): CSSProperties {
    const groupIndex = groups.findIndex((item) => item.code.toUpperCase() === code.toUpperCase());
    const palette = GROUP_PALETTE[(groupIndex < 0 ? GROUP_PALETTE.length - 1 : groupIndex) % GROUP_PALETTE.length];
    return { color: palette.color, backgroundColor: palette.background };
}

function getStoredStatus(plan: CalendarSchedule): string {
    return plan.storedStatusCode || plan.statusCode;
}

function isEditable(plan: CalendarSchedule): boolean {
    return !plan.isDeleted && ["DRAFT", "PENDING"].includes(getStoredStatus(plan));
}

function isSoftDeletable(plan: CalendarSchedule): boolean {
    return !plan.isDeleted && ["DRAFT", "PENDING"].includes(getStoredStatus(plan));
}

function isCancellable(plan: CalendarSchedule): boolean {
    return !plan.isDeleted && ["PENDING", "IN_PROGRESS"].includes(getStoredStatus(plan));
}

function executionSignature(form: ExecutionForm): string {
    return JSON.stringify({
        actualDate: form.actualDate,
        resultCode: form.resultCode,
        actualCost: form.actualCost,
        resultNote: form.resultNote.trim(),
    });
}

export default function PMPlanCalendar() {
    // All calls use the app's existing axiosPrivate + refresh-token interceptor.
    const pmApis = usePmApis();
    const initialDate = new Date();

    const [activeView, setActiveView] = useState<PlanningView>("CALENDAR");
    const [month, setMonth] = useState(initialDate.getMonth());
    const [year, setYear] = useState(initialDate.getFullYear());
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [plans, setPlans] = useState<CalendarSchedule[]>([]);
    const [myTasks, setMyTasks] = useState<CalendarSchedule[]>([]);
    const [groups, setGroups] = useState<EquipmentGroup[]>([]);
    const [statuses, setStatuses] = useState<PmScheduleStatus[]>([]);
    const [planOptions, setPlanOptions] = useState<PmPlan[]>([]);
    const [equipmentOptions, setEquipmentOptions] = useState<Equipment[]>([]);
    const [employeeOptions, setEmployeeOptions] = useState<Employee[]>([]);

    const [scheduleModal, setScheduleModal] = useState<ScheduleModalMode>(null);
    const [editingSchedule, setEditingSchedule] = useState<CalendarSchedule | null>(null);
    const [selectedTask, setSelectedTask] = useState<CalendarSchedule | null>(null);
    const [executionForm, setExecutionForm] = useState<ExecutionForm>({
        actualDate: getCurrentDateKey(),
        resultCode: "PASS",
        actualCost: "",
        resultNote: "",
    });
    const [hasSavedResult, setHasSavedResult] = useState(false);
    const [savedExecutionSignature, setSavedExecutionSignature] = useState("");
    const [latestExecution, setLatestExecution] = useState<PmExecution | null>(null);
    const [taskStatusHistory, setTaskStatusHistory] = useState<PmScheduleStatusHistory[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingTasks, setIsLoadingTasks] = useState(false);
    const [isLoadingFormOptions, setIsLoadingFormOptions] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [submittingId, setSubmittingId] = useState<string | number | null>(null);
    const [isStartingTask, setIsStartingTask] = useState(false);
    const [isCompletingTask, setIsCompletingTask] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [lookupError, setLookupError] = useState("");
    const [saveError, setSaveError] = useState("");
    const [taskError, setTaskError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [scheduleForm, setScheduleForm] = useState<ScheduleForm>({
        date: getCurrentDateKey(), pmPlanId: "", equipmentId: "", assignedEmployeeId: "", remark: "",
    });

    const loadSchedules = useCallback(
        async (signal?: AbortSignal): Promise<void> => {
            setIsLoading(true);
            setLoadError("");

            try {
                const result = await pmApis.schedules.getSchedules({ signal });

                // ไม่อัปเดต state ถ้า request ถูกยกเลิก
                if (signal?.aborted) return;

                if (result.success) {
                    setPlans(
                        result.data.filter((item) => !item.isDeleted)
                    );
                } else {
                    setLoadError(
                        result.message || "Unable to load PM schedules."
                    );
                }
            } catch (error) {
                if (signal?.aborted) return;

                console.error("Load PM schedules failed:", error);

                setLoadError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load PM schedules."
                );
            } finally {
                if (!signal?.aborted) {
                    setIsLoading(false);
                }
            }
        },
        [pmApis]
    );

    const loadMyTasks = useCallback(async (signal?: AbortSignal): Promise<void> => {
        setIsLoadingTasks(true);
        setTaskError("");
        // Load all active tasks assigned to the signed-in user. Backend scopes by Principal.
        const result = await pmApis.schedules.getMyTasks({ signal });
        if (signal?.aborted) return;
        if (result.success) setMyTasks(result.data.filter((item) => !item.isDeleted));
        else if (result.message) setTaskError(result.message);
        setIsLoadingTasks(false);
    }, [pmApis]);

    const loadLookups = useCallback(async (signal?: AbortSignal): Promise<void> => {
        setLookupError("");
        const [groupsResult, statusesResult] = await Promise.all([
            pmApis.masterData.getEquipmentGroups({ signal }),
            pmApis.masterData.getScheduleStatuses({ signal }),
        ]);
        if (signal?.aborted) return;
        const errors: string[] = [];
        if (groupsResult.success) setGroups(groupsResult.data);
        else if (groupsResult.message) errors.push(groupsResult.message);
        if (statusesResult.success) setStatuses(statusesResult.data);
        else if (statusesResult.message) errors.push(statusesResult.message);
        setLookupError(errors.join(" "));
    }, [pmApis]);

    useEffect(() => {
        const controller = new AbortController();
        void loadSchedules(controller.signal);
        void loadLookups(controller.signal);
        return () => controller.abort();
    }, [loadSchedules, loadLookups]);

    useEffect(() => {
        if (activeView !== "MY_TASKS") return;
        const controller = new AbortController();
        void loadMyTasks(controller.signal);
        return () => controller.abort();
    }, [activeView, loadMyTasks]);

    const visiblePlans = useMemo(() => plans.filter((plan) => {
        const planDate = new Date(`${plan.date}T00:00:00`);
        const sameMonth = planDate.getFullYear() === year && planDate.getMonth() === month;
        const sameStatus = statusFilter === "ALL" || getStoredStatus(plan) === statusFilter || plan.statusCode === statusFilter;
        return sameMonth && sameStatus;
    }), [plans, year, month, statusFilter]);

    const visibleTasks = useMemo(() => myTasks.filter((task) =>
        statusFilter === "ALL" || task.statusCode === statusFilter
    ), [myTasks, statusFilter]);

    const calendarDays = useMemo(() => buildCalendarDays(year, month), [year, month]);
    const plansByDate = useMemo(() => visiblePlans.reduce<Record<string, CalendarSchedule[]>>((result, plan) => {
        result[plan.date] ??= [];
        result[plan.date].push(plan);
        return result;
    }, {}), [visiblePlans]);

    const monthStats = useMemo(() => {
        const monthPlans = plans.filter((plan) => {
            const date = new Date(`${plan.date}T00:00:00`);
            return date.getFullYear() === year && date.getMonth() === month;
        });
        return {
            total: monthPlans.length,
            pending: monthPlans.filter((plan) => getStoredStatus(plan) === "PENDING" || plan.statusCode === "OVERDUE").length,
            inProgress: monthPlans.filter((plan) => plan.statusCode === "IN_PROGRESS").length,
            completed: monthPlans.filter((plan) => plan.statusCode === "COMPLETED").length,
        };
    }, [plans, year, month]);

    const myTaskStats = useMemo(() => ({
        pending: myTasks.filter((task) => getStoredStatus(task) === "PENDING").length,
        inProgress: myTasks.filter((task) => getStoredStatus(task) === "IN_PROGRESS").length,
        overdue: myTasks.filter((task) => task.statusCode === "OVERDUE").length,
    }), [myTasks]);

    const years = useMemo(() => {
        const currentYear = new Date().getFullYear();
        return Array.from({ length: 9 }, (_, index) => currentYear - 4 + index);
    }, []);

    const filteredEquipmentOptions = useMemo(() => {
        const selectedPlan = planOptions.find((plan) => String(plan.pmPlanId) === scheduleForm.pmPlanId);
        if (!selectedPlan) return equipmentOptions;
        return equipmentOptions.filter(
            (equipment) => String(equipment.equipmentGroupId) === String(selectedPlan.equipmentGroupId),
        );
    }, [equipmentOptions, planOptions, scheduleForm.pmPlanId]);

    function changeMonth(offset: number): void {
        const next = new Date(year, month + offset, 1);
        setMonth(next.getMonth());
        setYear(next.getFullYear());
    }

    async function loadFormOptions(): Promise<void> {
        setIsLoadingFormOptions(true);
        const [plansResult, equipmentResult, employeesResult] = await Promise.all([
            pmApis.plans.getActivePlans(),
            pmApis.equipment.searchEquipments({ isActive: true }),
            pmApis.employees.getEmployees({ params: { isActive: true } }),
        ]);
        if (plansResult.success) setPlanOptions(plansResult.data);
        if (equipmentResult.success) setEquipmentOptions(equipmentResult.data);
        if (employeesResult.success) setEmployeeOptions(employeesResult.data);
        const errors = [plansResult, equipmentResult, employeesResult]
            .filter((result) => !result.success)
            .map((result) => result.message)
            .filter(Boolean);
        if (errors.length) setSaveError(errors.join(" "));
        setIsLoadingFormOptions(false);
    }

    async function openCreatePlan(date = toDateKey(year, month, 1)): Promise<void> {
        setSaveError("");
        setLoadError("");
        setSuccessMessage("");
        setEditingSchedule(null);
        setScheduleForm({
            date,
            pmPlanId: "",
            equipmentId: "",
            assignedEmployeeId: "",
            remark: "",
        });
        setScheduleModal("CREATE");
        await loadFormOptions();
    }

    async function openEditPlan(plan: CalendarSchedule): Promise<void> {
        if (!isEditable(plan)) return;
        setSaveError("");
        setSuccessMessage("");
        setEditingSchedule(plan);
        setScheduleForm({
            date: plan.date,
            pmPlanId: String(plan.pmPlanId),
            equipmentId: String(plan.equipmentId),
            assignedEmployeeId: plan.assignedEmployeeId == null ? "" : String(plan.assignedEmployeeId),
            remark: plan.remark ?? "",
        });
        setScheduleModal("EDIT");
        await loadFormOptions();
    }

    async function handleSaveSchedule(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSaveError("");
        setIsSaving(true);
        const payload = {
            pmPlanId: scheduleForm.pmPlanId,
            equipmentId: scheduleForm.equipmentId,
            dueDate: scheduleForm.date,
            assignedEmployeeId: scheduleForm.assignedEmployeeId
                ? Number(scheduleForm.assignedEmployeeId)
                : null,
            remark: scheduleForm.remark.trim() || null,
        };

        const result = scheduleModal === "EDIT" && editingSchedule
            ? await pmApis.schedules.updateSchedule(editingSchedule.id, payload)
            : await pmApis.schedules.createSchedule(payload);
        if (!result.success) {
            setSaveError(result.message ?? "Unable to save PM schedule.");
            setIsSaving(false);
            return;
        }
        const savedDate = new Date(`${scheduleForm.date}T00:00:00`);
        setMonth(savedDate.getMonth());
        setYear(savedDate.getFullYear());
        setStatusFilter("ALL");
        setScheduleModal(null);
        setEditingSchedule(null);
        setIsSaving(false);
        setSuccessMessage(scheduleModal === "EDIT" ? "PM Schedule updated successfully." : "PM Schedule created successfully.");
        await loadSchedules();
        if (activeView === "MY_TASKS") await loadMyTasks();
    }

    async function handleSubmitSchedule(id: string | number): Promise<void> {
        // const confirmed = window.confirm(
        //     "Submit this PM Schedule for approval? After submission, its status will change from DRAFT to PENDING."
        // );
        // if (!confirmed) return;

        setLoadError("");
        setSaveError("");
        setSuccessMessage("");
        setSubmittingId(id);

        try {
            const result = await pmApis.schedules.submitSchedule(id);
            if (!result.success) {
                setLoadError(result.message ?? "Unable to submit PM Schedule.");
                return;
            }

            setSuccessMessage("PM Schedule submitted successfully. Status is now PENDING and waiting for approval.");
            await loadSchedules();
        } catch (error) {
            console.error("Submit PM Schedule failed:", error);
            setLoadError(error instanceof Error ? error.message : "An unexpected error occurred while submitting PM Schedule.");
        } finally {
            setSubmittingId(null);
        }
    }

    async function handleSoftDelete(plan: CalendarSchedule): Promise<void> {
        if (!isSoftDeletable(plan)) return;
        const confirmed = window.confirm(
            `Soft delete this PM Schedule?\n${plan.serialNumber} - ${plan.equipmentName}\nThe record will be kept in the database and hidden from normal lists.`
        );
        if (!confirmed) return;
        const result = await pmApis.schedules.softDeleteSchedule(plan.id, "Soft deleted from PM Planning");
        if (!result.success) {
            setLoadError(result.message ?? "Unable to soft delete PM schedule.");
            return;
        }
        setSuccessMessage("PM Schedule was soft deleted. The database record and history are retained.");
        await loadSchedules();
    }

    async function openTask(task: CalendarSchedule): Promise<void> {
        setSelectedTask(task);
        setTaskError("");
        setHasSavedResult(false);
        setSavedExecutionSignature("");
        setLatestExecution(null);
        setTaskStatusHistory([]);
        const timelineResult = await pmApis.schedules.getStatusHistory(task.id);
        if (timelineResult.success) setTaskStatusHistory(timelineResult.data);
        setExecutionForm({ actualDate: getCurrentDateKey(), resultCode: "PASS", actualCost: "", resultNote: "" });

        if (getStoredStatus(task) === "IN_PROGRESS") {
            const historyResult = await pmApis.history.getCurrentBySchedule(task.id);
            if (historyResult.success && historyResult.data) {
                const latest = historyResult.data as PmExecution;
                setLatestExecution(latest);
                setHasSavedResult(Boolean(latest.resultCode));
                const loadedForm: ExecutionForm = {
                    actualDate: latest.actualDate || getCurrentDateKey(),
                    resultCode: latest.resultCode || "PASS",
                    actualCost: latest.actualCost == null ? "" : String(latest.actualCost),
                    resultNote: latest.resultNote || "",
                };
                setExecutionForm(loadedForm);
                setSavedExecutionSignature(executionSignature(loadedForm));
            }
        }
    }

    async function handleStartTask(): Promise<void> {
        if (!selectedTask) return;
        setIsStartingTask(true);
        setTaskError("");
        const result = await pmApis.schedules.startTask(selectedTask.id);
        if (!result.success) {
            setTaskError(result.message ?? "Unable to start this PM task.");
            setIsStartingTask(false);
            return;
        }
        const updated: CalendarSchedule = { ...selectedTask, statusCode: "IN_PROGRESS", storedStatusCode: "IN_PROGRESS", statusName: "In Progress" };
        setSelectedTask(updated);
        setIsStartingTask(false);
        setSuccessMessage("PM task started. Status changed to IN_PROGRESS.");
        await Promise.all([loadSchedules(), loadMyTasks()]);
    }

    async function handleSaveExecution(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        if (!selectedTask) return;
        setIsSaving(true);
        setTaskError("");
        const result = await pmApis.history.createExecution({
            pmScheduleId: selectedTask.id,
            equipmentId: selectedTask.equipmentId,
            actualDate: executionForm.actualDate,
            actualCost: executionForm.actualCost === "" ? null : Number(executionForm.actualCost),
            resultCode: executionForm.resultCode,
            resultNote: executionForm.resultNote.trim() || null,
        });
        if (!result.success) {
            setTaskError(result.message ?? "Unable to save PM result.");
            setIsSaving(false);
            return;
        }
        const saved = result.data as PmExecution;
        setLatestExecution(saved);
        setHasSavedResult(true);
        setSavedExecutionSignature(executionSignature(executionForm));
        setIsSaving(false);
        setSuccessMessage(
            executionForm.resultCode === "PASS"
                ? "PM result saved. You can now complete the PM task."
                : "PM result saved. The task remains IN_PROGRESS until the issue is resolved and a PASS result is recorded."
        );
    }

    async function handleCompleteTask(): Promise<void> {
        if (!selectedTask || !hasSavedResult || !latestExecution || latestExecution.resultCode !== "PASS"
            || executionForm.resultCode !== "PASS"
            || savedExecutionSignature !== executionSignature(executionForm)) return;
        const confirmed = window.confirm("Confirm PM completion? This will update the schedule to COMPLETED and save the PM history.");
        if (!confirmed) return;
        setIsCompletingTask(true);
        setTaskError("");
        const result = await pmApis.schedules.completeTask(selectedTask.id);
        if (!result.success) {
            setTaskError(result.message ?? "Unable to complete PM task.");
            setIsCompletingTask(false);
            return;
        }
        setIsCompletingTask(false);
        setSelectedTask(null);
        setSuccessMessage("PM completed successfully. Schedule, PM History, notifications and reports have been updated.");
        await Promise.all([loadSchedules(), loadMyTasks()]);
    }

    async function handleCancelSchedule(plan: CalendarSchedule): Promise<void> {
        if (!isCancellable(plan)) return;
        const remark = window.prompt(
            `Cancel PM Schedule ${plan.serialNumber} - ${plan.equipmentName}?\nPlease enter a cancellation reason:`
        );
        if (remark === null) return;
        if (!remark.trim()) {
            setLoadError("Please provide a cancellation reason.");
            return;
        }
        const result = await pmApis.schedules.cancelSchedule(plan.id, remark.trim());
        if (!result.success) {
            setLoadError(result.message ?? "Unable to cancel PM schedule.");
            return;
        }
        setLoadError("");
        setSuccessMessage("PM Schedule cancelled. The record and audit history are retained.");
        await loadSchedules();
    }

    function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>): void {
        if (event.target !== event.currentTarget || isSaving || isCompletingTask || isStartingTask) return;
        setScheduleModal(null);
        setSelectedTask(null);
    }

    function resetFilters(): void {
        const now = new Date();
        setMonth(now.getMonth());
        setYear(now.getFullYear());
        setStatusFilter("ALL");
    }

    return (
        <div className="pm-page">
            <div className="pm-content">
                <header className="pm-page-header">
                    <div>
                        <div className="pm-eyebrow">PREVENTIVE MAINTENANCE</div>
                        <h1>PM Planning</h1>
                        <p>Plan schedules, assign technicians and complete maintenance tasks in one workspace.</p>
                    </div>
                    <button className="pm-primary-button" onClick={() => void openCreatePlan()} type="button">
                        <span className="pm-plus">＋</span> New PM Schedule
                    </button>
                </header>

                {loadError && <div className="pm-alert pm-alert-error" role="alert"><div><strong>Unable to load PM schedules</strong><span>{loadError}</span></div><button type="button" onClick={() => void loadSchedules()}>Retry</button></div>}
                {lookupError && <div className="pm-alert pm-alert-error" role="alert">Lookup data: {lookupError}</div>}
                {successMessage && <div className="pm-alert pm-alert-success" role="status">{successMessage}</div>}

                <nav className="pm-planning-tabs" aria-label="PM planning views">
                    <button className={activeView === "CALENDAR" ? "active" : ""} onClick={() => setActiveView("CALENDAR")} type="button">Calendar</button>
                    <button className={activeView === "SCHEDULE_LIST" ? "active" : ""} onClick={() => setActiveView("SCHEDULE_LIST")} type="button">Schedule List</button>
                    <button className={activeView === "MY_TASKS" ? "active" : ""} onClick={() => setActiveView("MY_TASKS")} type="button">My Tasks</button>
                </nav>

                <section className="pm-filter-panel" aria-label="PM filters">
                    <div className="pm-filter-heading">
                        <div className="pm-filter-icon">☷</div>
                        <div><h2>{activeView === "MY_TASKS" ? "My Assigned Tasks" : "Filter PM Planning"}</h2><span>{activeView === "MY_TASKS" ? "Only schedules assigned to the signed-in employee are returned by the backend." : "Choose a month, year and status."}</span></div>
                    </div>
                    <div className="pm-filters">
                        {activeView !== "MY_TASKS" && <label className="pm-field"><span>Month</span><select value={month} onChange={(event: ChangeEvent<HTMLSelectElement>) => setMonth(Number(event.target.value))}>{MONTHS.map((name, index) => <option value={index} key={name}>{name}</option>)}</select></label>}
                        {activeView !== "MY_TASKS" && <label className="pm-field"><span>Year</span><select value={year} onChange={(event: ChangeEvent<HTMLSelectElement>) => setYear(Number(event.target.value))}>{years.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>}
                        <label className="pm-field pm-status-field"><span>Status</span><select value={statusFilter} onChange={(event: ChangeEvent<HTMLSelectElement>) => setStatusFilter(event.target.value)}><option value="ALL">All statuses</option>{statuses.filter((item) => item.isActive !== false).map((item) => <option value={item.code} key={String(item.id)}>{item.name}</option>)}</select></label>
                        <button className="pm-reset-button" onClick={resetFilters} type="button">Reset filters</button>
                        <button className="pm-refresh-button" onClick={() => void Promise.all([loadSchedules(), activeView === "MY_TASKS" ? loadMyTasks() : Promise.resolve()])} type="button" disabled={isLoading || isLoadingTasks}>↻ Refresh</button>
                    </div>
                </section>

                {activeView === "MY_TASKS" ? (
                    <>
                        <section className="pm-stats-grid pm-task-stats">
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-pending">◷</div><div><span>Pending</span><strong>{myTaskStats.pending}</strong></div></div>
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-progress">↻</div><div><span>In progress</span><strong>{myTaskStats.inProgress}</strong></div></div>
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-overdue">!</div><div><span>Overdue</span><strong>{myTaskStats.overdue}</strong></div></div>
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-total">▦</div><div><span>My tasks</span><strong>{myTasks.length}</strong></div></div>
                        </section>
                        <section className="pm-list-card">
                            <div className="pm-list-header"><div><h2>Tasks assigned to me</h2><p>The current employee is resolved from the authenticated Principal on the server.</p></div><span className="pm-result-count">{visibleTasks.length} records</span></div>
                            {isLoadingTasks ? <div className="pm-loading-state"><span className="pm-spinner" />Loading my assigned tasks...</div> : taskError ? <div className="pm-empty-state"><strong>Unable to load tasks</strong><span>{taskError}</span><button className="pm-secondary-button" type="button" onClick={() => void loadMyTasks()}>Retry</button></div> : visibleTasks.length === 0 ? <div className="pm-empty-state"><div className="pm-empty-icon">✓</div><strong>No assigned PM tasks</strong><span>There are no active PM tasks assigned to your employee account.</span></div> : (
                                <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>Due date</th><th>Equipment</th><th>Serial number</th><th>Zone</th><th>Status</th><th>Action</th></tr></thead><tbody>
                                    {visibleTasks.map((task) => <tr key={String(task.id)}>
                                        <td>{formatDate(task.date)}</td>
                                        <td className="pm-equipment-name">{task.equipmentName}</td>
                                        <td className="pm-serial">{task.serialNumber}</td>
                                        <td>{task.zoneCode || "-"}</td>
                                        <td><span className={`pm-status-badge ${toCssSlug(task.statusCode)}`}>{task.statusName}</span></td>
                                        <td><button className="pm-action-button primary" type="button" onClick={() => void openTask(task)}>{getStoredStatus(task) === "PENDING" ? "Open PM Task" : "Continue PM"}</button></td>
                                    </tr>)}
                                </tbody></table></div>
                            )}
                        </section>
                    </>
                ) : (
                    <>
                        <section className="pm-stats-grid" aria-label="Monthly plan summary">
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-total">▦</div><div><span>Total plans</span><strong>{monthStats.total}</strong></div></div>
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-pending">◷</div><div><span>Pending / Overdue</span><strong>{monthStats.pending}</strong></div></div>
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-progress">↻</div><div><span>In progress</span><strong>{monthStats.inProgress}</strong></div></div>
                            <div className="pm-stat-card"><div className="pm-stat-icon stat-completed">✓</div><div><span>Completed</span><strong>{monthStats.completed}</strong></div></div>
                        </section>

                        {activeView === "CALENDAR" && <section className="pm-calendar-card">
                            <div className="pm-calendar-toolbar"><div><h2>{MONTHS[month]} {year}</h2><p>{visiblePlans.length} plan{visiblePlans.length === 1 ? "" : "s"} shown</p></div><div className="pm-calendar-actions"><button className="pm-today-button" onClick={resetFilters} type="button">Today</button><div className="pm-month-nav"><button aria-label="Previous month" onClick={() => changeMonth(-1)} type="button">‹</button><button aria-label="Next month" onClick={() => changeMonth(1)} type="button">›</button></div></div></div>
                            {isLoading && plans.length === 0 ? <div className="pm-loading-state"><span className="pm-spinner" />Loading PM schedules...</div> : <div className="pm-calendar-grid">
                                {(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const).map((day) => <div className="pm-weekday" key={day}>{day}</div>)}
                                {calendarDays.map((cell, index) => {
                                    if (!cell) return <div className="pm-calendar-cell pm-empty-cell" key={`empty-${index}`} />;
                                    const dayPlans = plansByDate[cell.date] || [];
                                    return <button className={`pm-calendar-cell ${dayPlans.length ? "has-plans" : ""}`} key={cell.date} onClick={() => void openCreatePlan(cell.date)} type="button" title={`Create a plan on ${cell.date}`}>
                                        <span className="pm-day-number">{cell.day}</span><div className="pm-event-list">
                                            {dayPlans.slice(0, 3).map((plan) => <span className={`pm-event pm-status-${toCssSlug(plan.statusCode)}`} key={String(plan.id)} style={getGroupStyle(plan.equipmentGroupCode, groups)} title={`${plan.equipmentGroupName} - ${plan.equipmentName} (${plan.statusName})`}><span className="pm-event-dot" /><span className="pm-event-text">{plan.equipmentGroupName} · {plan.equipmentName}</span></span>)}
                                            {dayPlans.length > 3 && <span className="pm-more-events">+{dayPlans.length - 3} more</span>}
                                        </div><span className="pm-cell-add" aria-hidden="true">＋</span>
                                    </button>;
                                })}
                            </div>}
                            <div className="pm-calendar-footer"><div className="pm-legend">{groups.map((group) => <span key={String(group.id)}><i style={getGroupStyle(group.code, groups)} /> {group.name}</span>)}</div><span className="pm-calendar-hint">Select a date to create a PM schedule</span></div>
                        </section>}

                        <section className="pm-list-card">
                            <div className="pm-list-header"><div><h2>{activeView === "CALENDAR" ? `PM Schedules for ${MONTHS[month]} ${year}` : `Schedule List — ${MONTHS[month]} ${year}`}</h2><p>Create schedules as DRAFT, submit them for approval, and manage later workflow actions.</p></div><span className="pm-result-count">{visiblePlans.length} records</span></div>
                            {visiblePlans.length === 0 ? <div className="pm-empty-state"><div className="pm-empty-icon">▦</div><strong>No PM plans found</strong><span>Try changing the month, year or status filter.</span></div> : <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>Plan date</th><th>Equipment group</th><th>Equipment name</th><th>Serial number</th><th>Assigned technician</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                                {[...visiblePlans].sort((a, b) => a.date.localeCompare(b.date)).map((plan) => <tr key={String(plan.id)}>
                                    <td>{formatDate(plan.date)}</td>
                                    <td><span className="pm-group-tag" style={getGroupStyle(plan.equipmentGroupCode, groups)}>{plan.equipmentGroupName}</span></td>
                                    <td className="pm-equipment-name">{plan.equipmentName}</td>
                                    <td className="pm-serial">{plan.serialNumber}</td>
                                    <td>{plan.assignedEmployeeName || "Unassigned"}</td>
                                    <td><span className={`pm-status-badge ${toCssSlug(plan.statusCode)}`}>{plan.statusName}</span></td>
                                    <td><div className="pm-row-actions">
                                        <button className="pm-action-button" type="button" onClick={() => void openEditPlan(plan)} disabled={!isEditable(plan)} title={!isEditable(plan) ? "Only Draft or Pending schedules can be edited" : "Edit schedule"}>Edit</button>
                                        {getStoredStatus(plan) === "DRAFT" && (
                                            <button
                                                className="pm-action-button primary"
                                                type="button"
                                                onClick={() => void handleSubmitSchedule(plan.id)}
                                                disabled={submittingId === plan.id}
                                                title="Submit this DRAFT schedule for approval"
                                            >
                                                {submittingId === plan.id ? "Submitting..." : "Submit for Approval"}
                                            </button>
                                        )}
                                        {getStoredStatus(plan) === "PENDING" && (
                                            <span className="pm-status-badge pending">Waiting for approval</span>
                                        )}
                                        <button className="pm-action-button" type="button" onClick={() => void handleCancelSchedule(plan)} disabled={!isCancellable(plan)} title={!isCancellable(plan) ? "Only Pending or In Progress schedules can be cancelled" : "Cancel PM schedule"}>Cancel PM</button>
                                        <button className="pm-action-button danger" type="button" onClick={() => void handleSoftDelete(plan)} disabled={!isSoftDeletable(plan)} title={!isSoftDeletable(plan) ? "Only Draft or Pending schedules without execution history can be soft deleted" : "Soft delete schedule"}>Soft delete</button>
                                    </div></td>
                                </tr>)}
                            </tbody></table></div>}
                        </section>
                    </>
                )}
            </div>

            {scheduleModal && <div className="pm-modal-backdrop" role="presentation" onMouseDown={handleBackdropMouseDown}><form className="pm-modal" onSubmit={(event) => void handleSaveSchedule(event)}>
                <div className="pm-modal-header"><div><span className="pm-eyebrow">PM PLAN SETUP</span><h2>{scheduleModal === "EDIT" ? "Edit PM Schedule" : "Create PM Schedule"}</h2><p>{scheduleModal === "EDIT" ? "Only schedule details can be edited. Workflow status is controlled by PM actions." : "Select a PM Plan, equipment, technician and due date."}</p></div><button className="pm-close-button" type="button" onClick={() => setScheduleModal(null)} aria-label="Close" disabled={isSaving}>×</button></div>
                {saveError && <div className="pm-alert pm-alert-error" role="alert">{saveError}</div>}
                {isLoadingFormOptions ? <div className="pm-loading-state"><span className="pm-spinner" />Loading plans, equipment and employees...</div> : <>
                    <label className="pm-field"><span>PM Plan <em>Required</em></span><select value={scheduleForm.pmPlanId} onChange={(event: ChangeEvent<HTMLSelectElement>) => setScheduleForm({ ...scheduleForm, pmPlanId: event.target.value, equipmentId: "" })} required><option value="">Select PM Plan</option>{planOptions.map((plan) => <option value={String(plan.pmPlanId)} key={String(plan.pmPlanId)}>{plan.planCode} - {plan.planName}</option>)}</select></label>
                    <label className="pm-field"><span>Equipment <em>Required</em></span><select value={scheduleForm.equipmentId} onChange={(event: ChangeEvent<HTMLSelectElement>) => setScheduleForm({ ...scheduleForm, equipmentId: event.target.value })} required><option value="">Select Equipment</option>{filteredEquipmentOptions.map((equipment) => <option value={String(equipment.equipmentId)} key={String(equipment.equipmentId)}>{equipment.serialNumber} - {equipment.equipmentName}</option>)}</select></label>
                    <label className="pm-field"><span>PM Plan Date <em>Required</em></span><input type="date" value={scheduleForm.date} onChange={(event: ChangeEvent<HTMLInputElement>) => setScheduleForm({ ...scheduleForm, date: event.target.value })} required /></label>
                    <label className="pm-field"><span>Assigned Technician</span><select value={scheduleForm.assignedEmployeeId} onChange={(event: ChangeEvent<HTMLSelectElement>) => setScheduleForm({ ...scheduleForm, assignedEmployeeId: event.target.value })}><option value="">Unassigned</option>{employeeOptions.filter((employee) => employee.isActive).map((employee) => <option value={String(employee.employeeId)} key={String(employee.employeeId)}>{employee.employeeCode} - {employee.employeeName}</option>)}</select></label>
                    <label className="pm-field"><span>Remark</span><textarea rows={3} value={scheduleForm.remark} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setScheduleForm({ ...scheduleForm, remark: event.target.value })} placeholder="Optional note" /></label>
                    <div className="pm-modal-note"><strong>{scheduleModal === "EDIT" ? "Schedule status is not editable here" : "New schedule starts as DRAFT"}</strong><span>Submit a DRAFT schedule for approval to change it to PENDING. Start, complete and cancel actions manage later workflow statuses. Soft delete preserves the schedule record.</span></div>
                </>}
                <div className="pm-modal-actions"><button className="pm-secondary-button" type="button" onClick={() => setScheduleModal(null)} disabled={isSaving}>Cancel</button><button className="pm-primary-button" type="submit" disabled={isSaving || isLoadingFormOptions || planOptions.length === 0 || equipmentOptions.length === 0}>{isSaving ? "Saving..." : scheduleModal === "EDIT" ? "Save changes" : "Create schedule"}</button></div>
            </form></div>}

            {selectedTask && <div className="pm-modal-backdrop" role="presentation" onMouseDown={handleBackdropMouseDown}><section className="pm-task-drawer" role="dialog" aria-modal="true" aria-labelledby="pm-task-title">
                <div className="pm-modal-header"><div><span className="pm-eyebrow">TECHNICIAN WORKSPACE</span><h2 id="pm-task-title">PM Task #{selectedTask.id}</h2><p>{selectedTask.equipmentName} · {selectedTask.serialNumber}</p></div><button className="pm-close-button" type="button" onClick={() => setSelectedTask(null)} aria-label="Close">×</button></div>
                {taskError && <div className="pm-alert pm-alert-error" role="alert">{taskError}</div>}
                {taskStatusHistory.length > 0 && <section className="pm-status-timeline">
                    <h3>Status History</h3>
                    {taskStatusHistory.map((item) => <div className="pm-timeline-row" key={String(item.pmScheduleStatusHistoryId)}>
                        <span className="pm-timeline-dot" />
                        <div><strong>{item.oldStatusCode || "CREATED"} → {item.newStatusCode}</strong><span>{item.changedBy} · {new Date(item.changedAt).toLocaleString()}</span>{item.remark && <small>{item.remark}</small>}</div>
                    </div>)}
                </section>}
                <div className="pm-task-summary-grid">
                    <div><span>Due date</span><strong>{formatDate(selectedTask.date)}</strong></div>
                    <div><span>Group</span><strong>{selectedTask.equipmentGroupName}</strong></div>
                    <div><span>Zone</span><strong>{selectedTask.zoneCode || "-"}</strong></div>
                    <div><span>Status</span><strong><span className={`pm-status-badge ${toCssSlug(selectedTask.statusCode)}`}>{selectedTask.statusName}</span></strong></div>
                </div>
                {getStoredStatus(selectedTask) === "PENDING" ? <div className="pm-workflow-step"><span className="pm-step-number">1</span><div><h3>Start PM</h3><p>Starting the task changes PENDING to IN_PROGRESS. The backend verifies that this task is assigned to the signed-in technician.</p><button className="pm-primary-button" type="button" onClick={() => void handleStartTask()} disabled={isStartingTask}>{isStartingTask ? "Starting..." : "Start PM Task"}</button></div></div> : <>
                    <form className="pm-execution-form" onSubmit={(event) => void handleSaveExecution(event)}>
                        <div className="pm-workflow-step"><span className="pm-step-number">2</span><div><h3>Perform PM</h3><p>Carry out the maintenance work on the equipment, then record the inspection result and actual cost.</p></div></div>
                        <label className="pm-field"><span>Actual PM Date <em>Required</em></span><input type="date" value={executionForm.actualDate} onChange={(event: ChangeEvent<HTMLInputElement>) => setExecutionForm({ ...executionForm, actualDate: event.target.value })} required /></label>
                        <label className="pm-field"><span>PM Result <em>Required</em></span><select value={executionForm.resultCode} onChange={(event: ChangeEvent<HTMLSelectElement>) => setExecutionForm({ ...executionForm, resultCode: event.target.value as ExecutionResultCode })}><option value="PASS">PASS - Maintenance successful</option><option value="FAIL">FAIL - Problem found</option><option value="NEED_REPAIR">NEED REPAIR - Follow-up required</option></select></label>
                        <label className="pm-field"><span>Actual Cost <em>Required</em></span><input type="number" min="0" step="0.01" value={executionForm.actualCost} onChange={(event: ChangeEvent<HTMLInputElement>) => setExecutionForm({ ...executionForm, actualCost: event.target.value })} placeholder="Enter actual cost" required /></label>
                        <label className="pm-field"><span>PM Result / Work Detail</span><textarea rows={4} value={executionForm.resultNote} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setExecutionForm({ ...executionForm, resultNote: event.target.value })} placeholder="Describe work performed, inspection result and any issue found." /></label>
                        <div className="pm-modal-actions"><button className="pm-primary-button" type="submit" disabled={isSaving}>{isSaving ? "Saving result..." : "Save PM Result"}</button></div>
                    </form>
                    <div className="pm-complete-panel"><div className="pm-workflow-step"><span className="pm-step-number">3</span><div><h3>PM Completed?</h3><p>{hasSavedResult ? `Latest result: ${executionForm.resultCode}.` : "Save the PM result before completing this task."} A PASS result is required to complete the schedule.</p></div></div>
                        {latestExecution && <div className="pm-saved-result">Saved execution #{latestExecution.pmExecutionId} · {latestExecution.resultCode || "Result recorded"}</div>}
                        <button className="pm-primary-button pm-complete-button" type="button" onClick={() => void handleCompleteTask()} disabled={!hasSavedResult || !latestExecution || latestExecution.resultCode !== "PASS" || executionForm.resultCode !== "PASS" || savedExecutionSignature !== executionSignature(executionForm) || isCompletingTask}>{isCompletingTask ? "Completing..." : "Complete PM"}</button>
                        {hasSavedResult && (latestExecution?.resultCode !== "PASS" || executionForm.resultCode !== "PASS") && <p className="pm-validation-note">The task remains IN_PROGRESS. Resolve the issue and save a PASS result before completing.</p>}
                        {hasSavedResult && savedExecutionSignature !== executionSignature(executionForm) && <p className="pm-validation-note">You have unsaved changes. Save the PM result again before completing.</p>}
                    </div>
                </>}
                <div className="pm-modal-actions pm-drawer-footer"><button className="pm-secondary-button" type="button" onClick={() => setSelectedTask(null)}>Close</button></div>
            </section></div>}
        </div>
    );
}
