import { useCallback, useEffect, useMemo, useState } from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type { PmExecution, Equipment, Employee } from "@/api/pm-management/types";
import PmPageHeader from "./components/PmPageHeader";
import PmFeedback from "./components/PmFeedback";
import { formatCurrency, formatDate, readNumber, saveBlob } from "./pmPageUtils";
import "@/customize-styles/pm-modules.css";

export default function PMHistory() {
  const pm = usePmApis();
  const [items, setItems] = useState<PmExecution[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    const [historyResult, equipmentResult, employeeResult] = await Promise.all([
      pm.history.getHistory({ signal }), pm.equipment.getEquipments({ signal }), pm.employees.getEmployees({ signal }),
    ] as const);
    if (signal?.aborted) return;
    if (historyResult.success) setItems(historyResult.data as PmExecution[]); else setError(historyResult.message ?? "Unable to load PM history.");
    if (equipmentResult.success) setEquipment(equipmentResult.data);
    if (employeeResult.success) setEmployees(employeeResult.data);
    setLoading(false);
  }, [pm]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const visible = useMemo(() => items.filter((item) => {
    const text = `${item.equipment?.serialNumber ?? ""} ${item.equipment?.equipmentName ?? ""} ${item.performedBy ?? ""} ${item.employee?.employeeName ?? ""}`.toLowerCase();
    return (!search || text.includes(search.toLowerCase())) && (!fromDate || item.actualDate >= fromDate) && (!toDate || item.actualDate <= toDate);
  }).sort((a, b) => b.actualDate.localeCompare(a.actualDate)), [items, search, fromDate, toDate]);
  const totalCost = visible.reduce((sum, item) => sum + readNumber(item.actualCost), 0);

  async function exportHistory() {
    setExporting(true);
    const result = await pm.reports.exportHistoryReport({ ...(fromDate ? { fromDate } : {}), ...(toDate ? { toDate } : {}) });
    if (result.success) saveBlob(result.data, "pm-history.xlsx"); else setError(result.message ?? "Unable to export history.");
    setExporting(false);
  }

  return <main className="pm-module">
    <PmPageHeader title="PM History" description="Browse completed preventive maintenance records and actual execution costs." action={<button className="pm-btn pm-btn-primary" disabled={exporting} onClick={() => void exportHistory()}>{exporting ? "Exporting…" : "↓ Export Excel"}</button>} />
    <section className="pm-kpi-grid"><div className="pm-kpi"><div className="pm-kpi-label">TOTAL HISTORY RECORDS</div><div className="pm-kpi-value">{items.length}</div><div className="pm-kpi-foot">All execution records</div></div><div className="pm-kpi"><div className="pm-kpi-label">FILTERED RECORDS</div><div className="pm-kpi-value">{visible.length}</div><div className="pm-kpi-foot">Current search result</div></div><div className="pm-kpi"><div className="pm-kpi-label">ACTUAL COST</div><div className="pm-kpi-value" style={{ fontSize: 22 }}>{formatCurrency(totalCost)}</div><div className="pm-kpi-foot">Filtered records</div></div><div className="pm-kpi"><div className="pm-kpi-label">EQUIPMENT COVERED</div><div className="pm-kpi-value">{new Set(visible.map((item) => String(item.equipmentId))).size}</div><div className="pm-kpi-foot">Unique equipment</div></div></section>
    <section className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Maintenance History</div><div className="pm-panel-subtitle">Actual PM date, operator and result</div></div><div className="pm-toolbar"><input className="pm-input pm-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search equipment or operator" /><input className="pm-input" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="From date" /><input className="pm-input" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="To date" /><button className="pm-btn pm-btn-secondary" onClick={() => { setSearch(""); setFromDate(""); setToDate(""); }}>Reset</button></div></div>
      <PmFeedback loading={loading} error={error} onRetry={() => void load()} empty={!loading && !error && visible.length === 0} emptyText="No PM execution history found." />
      {!loading && !error && visible.length > 0 ? <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>ACTUAL PM DATE</th><th>EQUIPMENT</th><th>ZONE</th><th>PERFORMED BY</th><th>ACTUAL COST</th><th>RESULT / REMARK</th></tr></thead><tbody>{visible.map((item) => { const asset = item.equipment ?? equipment.find((value) => String(value.equipmentId) === String(item.equipmentId)); const performer = item.employee ?? employees.find((employee) => String(employee.employeeId) === String(item.performedByEmployeeId)); return <tr key={item.pmExecutionId}><td className="pm-primary-text">{formatDate(item.actualDate)}</td><td>{asset?.equipmentName ?? "—"}<div className="pm-secondary-text">{asset?.serialNumber ?? `Equipment #${item.equipmentId}`}</div></td><td>{typeof asset?.zone === "string" ? asset.zone : asset?.zone?.code ?? "—"}</td><td>{performer?.employeeName ?? item.performedBy ?? "—"}<div className="pm-secondary-text">{performer?.employeeCode ?? ""}</div></td><td>{formatCurrency(item.actualCost)}</td><td>{item.resultNote ?? "—"}</td></tr>; })}</tbody></table></div> : null}
      <div className="pm-pagination"><span>Showing {visible.length} records</span><button className="pm-btn pm-btn-secondary" onClick={() => void load()}>Refresh</button></div>
    </section>
  </main>;
}
