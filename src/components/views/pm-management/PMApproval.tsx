import { useCallback, useEffect, useMemo, useState } from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type { PmApproval, PmApprovalStatus } from "@/api/pm-management/types";
import PmPageHeader from "./components/PmPageHeader";
import PmFeedback from "./components/PmFeedback";
import { formatDate, formatDateTime, statusClass } from "./pmPageUtils";
import "@/customize-styles/pm-modules.css";

export default function PMApproval() {
  const pm = usePmApis();
  const [items, setItems] = useState<PmApproval[]>([]);
  const [statuses, setStatuses] = useState<PmApprovalStatus[]>([]);
  const [filter, setFilter] = useState("OPEN");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");
  const [selected, setSelected] = useState<PmApproval | null>(null);
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED" | "">("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    const [approvalResult, statusResult] = await Promise.all([pm.approvals.getApprovals({ signal }), pm.masterData.getApprovalStatuses({ signal })] as const);
    if (signal?.aborted) return;
    if (approvalResult.success) setItems(approvalResult.data as PmApproval[]); else setError(approvalResult.message ?? "Unable to load approvals.");
    if (statusResult.success) setStatuses(statusResult.data);
    setLoading(false);
  }, [pm]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const visible = useMemo(() => items.filter((item) => filter === "ALL" || (filter === "OPEN" ? item.status?.isTerminal !== true : item.status?.code === filter)), [items, filter]);
  const pendingCount = items.filter((item) => item.status?.isTerminal !== true).length;

  function openDecision(item: PmApproval, value: "APPROVED" | "REJECTED") { setSelected(item); setDecision(value); setComment(""); setSaveError(""); }
  async function submitDecision() {
    if (!selected || !decision) return;
    const status = statuses.find((item) => item.code.toUpperCase() === decision);
    if (!status) { setSaveError(`Approval status ${decision} is not configured in the database.`); return; }
    setSaving(true); setSaveError("");
    const result = await pm.approvals.reviewApproval(selected.pmScheduleApprovalId, { pmApprovalStatusId: status.id, approvalComment: comment.trim() || null });
    if (!result.success) setSaveError(result.message ?? "Unable to submit approval decision.");
    else { setSelected(null); await load(); }
    setSaving(false);
  }

  return <main className="pm-module">
    <PmPageHeader title="PM Approval" description="Review maintenance schedules submitted for approval." action={<button className="pm-btn pm-btn-secondary" onClick={() => void load()}>↻ Refresh</button>} />
    <section className="pm-kpi-grid"><div className="pm-kpi"><div className="pm-kpi-label">TOTAL REQUESTS</div><div className="pm-kpi-value">{items.length}</div><div className="pm-kpi-foot">All approval records</div></div><div className="pm-kpi"><div className="pm-kpi-label">WAITING FOR REVIEW</div><div className="pm-kpi-value">{pendingCount}</div><div className="pm-kpi-foot">Awaiting your decision</div></div><div className="pm-kpi"><div className="pm-kpi-label">APPROVED</div><div className="pm-kpi-value">{items.filter((item) => item.status?.code === "APPROVED").length}</div><div className="pm-kpi-foot">Approved requests</div></div><div className="pm-kpi"><div className="pm-kpi-label">REJECTED</div><div className="pm-kpi-value">{items.filter((item) => item.status?.code === "REJECTED").length}</div><div className="pm-kpi-foot">Rejected requests</div></div></section>
    <section className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Approval Queue</div><div className="pm-panel-subtitle">Status is loaded from approval status master data</div></div><select className="pm-select" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="OPEN">Open reviews</option><option value="ALL">All statuses</option>{statuses.map((status) => <option key={status.id} value={status.code}>{status.name}</option>)}</select></div>
      <PmFeedback loading={loading} error={error} onRetry={() => void load()} empty={!loading && !error && visible.length === 0} emptyText="No approval requests in this view." />
      {!loading && !error && visible.length > 0 ? <div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>REQUEST</th><th>EQUIPMENT</th><th>PLAN DATE</th><th>REQUESTED BY</th><th>REQUESTED AT</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visible.map((item) => { const code = item.status?.code ?? "UNKNOWN"; const canReview = item.status?.isTerminal !== true; return <tr key={item.pmScheduleApprovalId}><td><div className="pm-primary-text">Approval #{item.pmScheduleApprovalId}</div><div className="pm-secondary-text">Schedule #{item.pmScheduleId} · Level {item.approvalLevel}</div></td><td>{item.equipment?.equipmentName ?? item.schedule?.equipment?.equipmentName ?? "—"}<div className="pm-secondary-text">{item.equipment?.serialNumber ?? item.schedule?.equipment?.serialNumber ?? ""}</div></td><td>{formatDate(item.schedule?.dueDate)}</td><td>{item.requestedBy ?? "—"}</td><td>{formatDateTime(item.requestedAt)}</td><td><span className={`pm-status pm-status-${statusClass(code)}`}>{item.status?.name ?? code}</span></td><td>{canReview ? <div className="pm-toolbar"><button className="pm-btn pm-btn-primary" onClick={() => openDecision(item, "APPROVED")}>Approve</button><button className="pm-btn pm-btn-danger" onClick={() => openDecision(item, "REJECTED")}>Reject</button></div> : <span className="pm-secondary-text">Reviewed</span>}</td></tr>; })}</tbody></table></div> : null}
    </section>
    {selected ? <div className="pm-modal-backdrop"><section className="pm-modal"><div className="pm-modal-header"><h2>{decision === "APPROVED" ? "Approve PM Schedule" : "Reject PM Schedule"}</h2><button className="pm-btn pm-btn-secondary" onClick={() => setSelected(null)}>Close</button></div><div className="pm-modal-body">{saveError ? <div className="pm-alert">{saveError}</div> : null}<p style={{ color: "#52677e", fontSize: 12, lineHeight: 1.6 }}>You are about to <strong>{decision.toLowerCase()}</strong> approval request #{selected.pmScheduleApprovalId} for schedule #{selected.pmScheduleId}.</p><div className="pm-form-field"><label>Comment {decision === "REJECTED" ? "(recommended)" : "(optional)"}</label><textarea className="pm-textarea" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Enter approval comment…" /></div></div><div className="pm-modal-footer"><button className="pm-btn pm-btn-secondary" onClick={() => setSelected(null)}>Cancel</button><button className={`pm-btn ${decision === "APPROVED" ? "pm-btn-primary" : "pm-btn-danger"}`} disabled={saving} onClick={() => void submitDecision()}>{saving ? "Submitting…" : `Confirm ${decision.toLowerCase()}`}</button></div></section></div> : null}
  </main>;
}
