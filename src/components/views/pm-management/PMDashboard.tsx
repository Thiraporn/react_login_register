import { useCallback, useEffect, useMemo, useState } from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type { CalendarSchedule, EquipmentGroup, PmDashboardSummary } from "@/api/pm-management/types";
import PmPageHeader from "./components/PmPageHeader";
import PmFeedback from "./components/PmFeedback";
import { formatCurrency, formatDate, readNumber } from "./pmPageUtils";
import "@/customize-styles/pm-modules.css";

export default function PMDashboard() {
  const pm = usePmApis();
  const [summary, setSummary] = useState<PmDashboardSummary>({});
  const [schedules, setSchedules] = useState<CalendarSchedule[]>([]);
  const [groups, setGroups] = useState<EquipmentGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const year = new Date().getFullYear();

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    const [summaryResult, scheduleResult, groupsResult] = await Promise.all([
      pm.reports.getSummary({ year }, { signal }), pm.schedules.getSchedules({ signal }), pm.masterData.getEquipmentGroups({ signal }),
    ] as const);
    if (signal?.aborted) return;
    if (summaryResult.success && summaryResult.data && typeof summaryResult.data === "object") setSummary(summaryResult.data as PmDashboardSummary);
    if (scheduleResult.success) setSchedules(scheduleResult.data);
    else setError(scheduleResult.message ?? "Unable to load dashboard schedules.");
    if (groupsResult.success) setGroups(groupsResult.data);
    setLoading(false);
  }, [pm, year]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const currentYear = schedules.filter((item) => item.date.startsWith(String(year)));
  const total = readNumber(summary.totalSchedules, currentYear.length);
  const completed = readNumber(summary.completedSchedules, currentYear.filter((item) => item.statusCode === "COMPLETED").length);
  const inProgress = readNumber(summary.inProgressSchedules, currentYear.filter((item) => item.statusCode === "IN_PROGRESS").length);
  const overdue = readNumber(summary.overdueSchedules, currentYear.filter((item) => item.statusCode === "OVERDUE").length);
  const pending = readNumber(summary.pendingSchedules, currentYear.filter((item) => item.statusCode === "PENDING" || item.statusCode === "OVERDUE").length);
  const upcoming = useMemo(() => schedules.filter((item) => item.date >= new Date().toISOString().slice(0, 10) && item.statusCode !== "COMPLETED" && item.statusCode !== "CANCELLED").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6), [schedules]);
  const monthly = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(year, new Date().getMonth() - 5 + index, 1);
    const month = monthDate.getMonth(); const monthYear = monthDate.getFullYear();
    return { label: monthDate.toLocaleDateString("en-US", { month: "short" }), value: schedules.filter((item) => { const date = new Date(`${item.date}T00:00:00`); return date.getMonth() === month && date.getFullYear() === monthYear; }).length };
  }), [schedules, year]);
  const maximum = Math.max(1, ...monthly.map((item) => item.value));
  const groupTotals = groups.map((group) => ({ name: group.name, count: currentYear.filter((item) => item.equipmentGroupCode === group.code).length })).filter((item) => item.count > 0);
  const maxGroup = Math.max(1, ...groupTotals.map((item) => item.count));
  const completionRate = total ? Math.round(completed / total * 100) : 0;

  return <main className="pm-module">
    <PmPageHeader title="PM Dashboard" description={`Maintenance performance overview for ${year}.`} action={<button className="pm-btn pm-btn-secondary" onClick={() => void load()}>↻ Refresh data</button>} />
    {error ? <div className="pm-alert">{error}</div> : null}
    <section className="pm-kpi-grid"><div className="pm-kpi"><div className="pm-kpi-label">TOTAL SCHEDULES</div><div className="pm-kpi-value">{total}</div><div className="pm-kpi-foot">Current year</div></div><div className="pm-kpi"><div className="pm-kpi-label">PENDING / OVERDUE</div><div className="pm-kpi-value">{pending}</div><div className="pm-kpi-foot">Require action</div></div><div className="pm-kpi"><div className="pm-kpi-label">IN PROGRESS</div><div className="pm-kpi-value">{inProgress}</div><div className="pm-kpi-foot">Work currently underway</div></div><div className="pm-kpi"><div className="pm-kpi-label">COMPLETION RATE</div><div className="pm-kpi-value">{completionRate}%</div><div className="pm-kpi-foot">{completed} of {total} completed</div></div></section>
    <section className="pm-grid-2"><div className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">PM Schedule Trend</div><div className="pm-panel-subtitle">Number of scheduled jobs in the last six months</div></div></div><div className="pm-panel-body">{loading ? <PmFeedback loading /> : <><div className="pm-chart">{monthly.map((item) => <div className="pm-chart-item" key={item.label}><div className="pm-chart-bar" style={{ height: `${Math.max(4, item.value / maximum * 100)}%` }} title={`${item.value} schedules`} /><div className="pm-chart-label">{item.label}</div></div>)}</div><div className="pm-legend"><span>PM schedules</span><span style={{ color: "#8c98a8" }}>Last six months</span></div></>}</div></div>
      <div className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Workload by Equipment Group</div><div className="pm-panel-subtitle">Current year schedule distribution</div></div></div><div className="pm-panel-body">{loading ? <PmFeedback loading /> : groupTotals.length === 0 ? <PmFeedback empty emptyText="No group schedule data available." /> : groupTotals.map((item) => <div className="pm-bar-row" key={item.name}><div className="pm-bar-name">{item.name}</div><div className="pm-bar-track"><div className="pm-bar-fill" style={{ width: `${item.count / maxGroup * 100}%` }} /></div><div className="pm-bar-value">{item.count}</div></div>)}</div></div></section>
    <section className="pm-grid-2"><div className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Upcoming Maintenance</div><div className="pm-panel-subtitle">Next scheduled items</div></div></div>{loading ? <PmFeedback loading /> : upcoming.length === 0 ? <PmFeedback empty emptyText="No upcoming maintenance found." /> : <div className="pm-panel-body pm-list">{upcoming.map((item) => <div className="pm-list-row" key={item.id}><div><div className="pm-list-title">{item.equipmentName}</div><div className="pm-list-description">{item.serialNumber} · {item.equipmentGroupName}</div><div className="pm-list-description">Due {formatDate(item.date)}</div></div><span className={`pm-status pm-status-${item.statusCode.toLowerCase()}`}>{item.statusName}</span></div>)}</div>}</div>
      <div className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Cost Snapshot</div><div className="pm-panel-subtitle">Year-to-date maintenance cost</div></div></div><div className="pm-panel-body"><div className="pm-kpi-value" style={{ fontSize: 29 }}>{formatCurrency(readNumber(summary.totalCost))}</div><div className="pm-secondary-text" style={{ marginTop: 8 }}>Total reported PM cost for {year}</div><div style={{ marginTop: 20, height: 1, background: "#edf0f4" }} /><div className="pm-list-row"><div className="pm-list-title">Overdue jobs</div><span className="pm-status pm-status-overdue">{overdue} overdue</span></div><div className="pm-list-row"><div className="pm-list-title">Completed jobs</div><span className="pm-status pm-status-completed">{completed} completed</span></div></div></div></section>
  </main>;
}
