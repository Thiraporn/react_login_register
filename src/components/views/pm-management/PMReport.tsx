import { useCallback, useEffect, useState } from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type { EquipmentGroup, Zone, PmCostReportRow } from "@/api/pm-management/types";
import PmPageHeader from "./components/PmPageHeader";
import PmFeedback from "./components/PmFeedback";
import { formatCurrency, readNumber, readText, saveBlob } from "./pmPageUtils";
import "@/customize-styles/pm-modules.css";

export default function PMReport() {
  const pm = usePmApis();
  const today = new Date();
  const [fromDate, setFromDate] = useState(`${today.getFullYear()}-01-01`);
  const [toDate, setToDate] = useState(today.toISOString().slice(0, 10));
  const [groupId, setGroupId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [groups, setGroups] = useState<EquipmentGroup[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [rows, setRows] = useState<PmCostReportRow[]>([]);
  const [summary, setSummary] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const loadLookups = useCallback(async (signal?: AbortSignal) => {
    const [groupResult, zoneResult] = await Promise.all([pm.masterData.getEquipmentGroups({ signal }), pm.masterData.getZones({ signal })] as const);
    if (signal?.aborted) return;
    if (groupResult.success) setGroups(groupResult.data);
    if (zoneResult.success) setZones(zoneResult.data);
  }, [pm]);
  const loadReport = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    const query = { fromDate, toDate, ...(groupId ? { equipmentGroupId: groupId } : {}), ...(zoneId ? { zoneId } : {}) };
    const [costResult, summaryResult] = await Promise.all([pm.reports.getCostReport(query, { signal }), pm.reports.getSummary(query, { signal })]);
    if (signal?.aborted) return;
    if (costResult.success) {
      const raw = costResult.data as unknown;
      if (Array.isArray(raw)) setRows(raw as PmCostReportRow[]);
      else if (raw && typeof raw === "object") {
        const record = raw as { items?: unknown[]; groups?: unknown[]; content?: unknown[]; breakdown?: unknown[] };
        const list = record.items ?? record.groups ?? record.content ?? record.breakdown;
        setRows(Array.isArray(list) ? list as PmCostReportRow[] : []);
      } else setRows([]);
    } else setError(costResult.message ?? "Unable to load cost report.");
    if (summaryResult.success && summaryResult.data && typeof summaryResult.data === "object") setSummary(summaryResult.data as Record<string, unknown>);
    setLoading(false);
  }, [pm, fromDate, toDate, groupId, zoneId]);
  useEffect(() => { const controller = new AbortController(); void loadLookups(controller.signal); return () => controller.abort(); }, [loadLookups]);
  useEffect(() => { const controller = new AbortController(); void loadReport(controller.signal); return () => controller.abort(); }, [loadReport]);

  const totalCost = rows.reduce((sum, row) => sum + readNumber(row.actualCost ?? row.totalCost ?? row.estimatedCost), 0);
  const totalSchedules = rows.reduce((sum, row) => sum + readNumber(row.totalSchedules), 0);
  const maxCost = Math.max(1, ...rows.map((row) => readNumber(row.actualCost ?? row.totalCost ?? row.estimatedCost)));
  const summaryCost = readNumber(summary.totalActualCost ?? summary.totalCost, totalCost);

  async function exportReport() {
    setExporting(true);
    const result = await pm.reports.exportCostReport({ fromDate, toDate, ...(groupId ? { equipmentGroupId: groupId } : {}), ...(zoneId ? { zoneId } : {}) });
    if (result.success) saveBlob(result.data, `pm-cost-report-${fromDate}-${toDate}.xlsx`);
    else setError(result.message ?? "Unable to export report.");
    setExporting(false);
  }

  return <main className="pm-module">
    <PmPageHeader title="PM Report" description="Review preventive maintenance completion and cost by period, equipment group and zone." action={<button className="pm-btn pm-btn-primary" disabled={exporting} onClick={() => void exportReport()}>{exporting ? "Exporting…" : "↓ Export Excel"}</button>} />
    <section className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Report Filters</div><div className="pm-panel-subtitle">Choose a reporting period and equipment scope</div></div><button className="pm-btn pm-btn-secondary" onClick={() => { setFromDate(`${today.getFullYear()}-01-01`); setToDate(today.toISOString().slice(0, 10)); setGroupId(""); setZoneId(""); }}>Reset filters</button></div><div className="pm-panel-body"><div className="pm-toolbar"><label className="pm-form-field"><span className="pm-helper">From date</span><input className="pm-input" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label><label className="pm-form-field"><span className="pm-helper">To date</span><input className="pm-input" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label><label className="pm-form-field"><span className="pm-helper">Equipment group</span><select className="pm-select" value={groupId} onChange={(e) => setGroupId(e.target.value)}><option value="">All groups</option>{groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label><label className="pm-form-field"><span className="pm-helper">Zone</span><select className="pm-select" value={zoneId} onChange={(e) => setZoneId(e.target.value)}><option value="">All zones</option>{zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.code || zone.name}</option>)}</select></label></div></div></section>
    <section className="pm-kpi-grid"><div className="pm-kpi"><div className="pm-kpi-label">TOTAL COST</div><div className="pm-kpi-value" style={{ fontSize: 22 }}>{formatCurrency(summaryCost)}</div><div className="pm-kpi-foot">Cost in selected period</div></div><div className="pm-kpi"><div className="pm-kpi-label">SCHEDULES</div><div className="pm-kpi-value">{readNumber(summary.totalSchedules, totalSchedules)}</div><div className="pm-kpi-foot">PM schedules in report</div></div><div className="pm-kpi"><div className="pm-kpi-label">COMPLETED</div><div className="pm-kpi-value">{readNumber(summary.completedSchedules)}</div><div className="pm-kpi-foot">Completed PM jobs</div></div><div className="pm-kpi"><div className="pm-kpi-label">AVERAGE COST</div><div className="pm-kpi-value" style={{ fontSize: 22 }}>{formatCurrency(rows.length ? summaryCost / rows.length : 0)}</div><div className="pm-kpi-foot">Average per group row</div></div></section>
    <section className="pm-grid-2"><div className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Cost by Equipment Group</div><div className="pm-panel-subtitle">Actual or reported cost contribution</div></div></div><div className="pm-panel-body">{loading ? <PmFeedback loading /> : error ? <PmFeedback error={error} onRetry={() => void loadReport()} /> : rows.length === 0 ? <PmFeedback empty emptyText="No cost data for this period." /> : rows.map((row, index) => { const value = readNumber(row.actualCost ?? row.totalCost ?? row.estimatedCost); return <div className="pm-bar-row" key={`${row.equipmentGroupId ?? index}`}><div className="pm-bar-name">{readText(row.equipmentGroupName ?? row.equipmentGroupCode, `Group ${index + 1}`)}</div><div className="pm-bar-track"><div className="pm-bar-fill" style={{ width: `${Math.max(2, value / maxCost * 100)}%` }} /></div><div className="pm-bar-value">{formatCurrency(value)}</div></div>; })}</div></div><div className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Reporting Notes</div><div className="pm-panel-subtitle">Cost calculation source</div></div></div><div className="pm-panel-body"><div className="pm-list"><div className="pm-list-row"><div><div className="pm-list-title">Actual PM Cost</div><div className="pm-list-description">Uses recorded execution cost when available.</div></div></div><div className="pm-list-row"><div><div className="pm-list-title">Estimated PM Cost</div><div className="pm-list-description">Used for schedules that do not have an execution cost yet.</div></div></div><div className="pm-list-row"><div><div className="pm-list-title">Period</div><div className="pm-list-description">{fromDate} to {toDate}</div></div></div></div></div></div></section>
    <section className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Cost Detail</div><div className="pm-panel-subtitle">Summary by equipment group</div></div></div><PmFeedback loading={loading} error={error} empty={!loading && !error && rows.length === 0} />{!loading && !error && rows.length > 0 ? <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>EQUIPMENT GROUP</th><th>EQUIPMENT COUNT</th><th>SCHEDULES</th><th>COMPLETED</th><th>ESTIMATED COST</th><th>ACTUAL COST</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.equipmentGroupId ?? index}`}><td className="pm-primary-text">{readText(row.equipmentGroupName ?? row.equipmentGroupCode)}</td><td>{readNumber(row.totalEquipment)}</td><td>{readNumber(row.totalSchedules)}</td><td>{readNumber(row.completedSchedules)}</td><td>{formatCurrency(row.estimatedCost)}</td><td className="pm-primary-text">{formatCurrency(row.actualCost ?? row.totalCost)}</td></tr>)}</tbody></table></div> : null}</section>
  </main>;
}
