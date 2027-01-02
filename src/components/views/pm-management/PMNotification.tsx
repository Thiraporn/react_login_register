import { useCallback, useEffect, useMemo, useState } from "react";
import usePmApis from "@/hooks/pm-management/usePmApis";
import type { PmNotification } from "@/api/pm-management/types";
import PmPageHeader from "./components/PmPageHeader";
import PmFeedback from "./components/PmFeedback";
import { formatDateTime } from "./pmPageUtils";
import "@/customize-styles/pm-modules.css";

export default function PMNotification() {
  const pm = usePmApis();
  const [items, setItems] = useState<PmNotification[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState<string>("");

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError("");
    const result = await pm.notifications.getNotifications({ signal });
    if (signal?.aborted) return;
    if (result.success) setItems(result.data as PmNotification[]);
    else setError(result.message ?? "Unable to load notifications.");
    setLoading(false);
  }, [pm]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);

  const unreadCount = items.filter((item) => item.isRead === false || (!item.isRead && !item.readAt)).length;
  const filtered = useMemo(() => items.filter((item) => filter === "ALL" || (filter === "UNREAD" ? item.isRead === false || (!item.isRead && !item.readAt) : item.isRead === true || Boolean(item.readAt))), [items, filter]);

  async function markRead(item: PmNotification) {
    if (item.isRead || item.readAt) return;
    setBusy(String(item.pmNotificationId)); setActionError("");
    const result = await pm.notifications.markAsRead(item.pmNotificationId);
    if (!result.success) setActionError(result.message ?? "Unable to mark notification as read.");
    else setItems((old) => old.map((entry) => String(entry.pmNotificationId) === String(item.pmNotificationId) ? { ...entry, isRead: true, readAt: new Date().toISOString() } : entry));
    setBusy("");
  }
  async function markAllRead() {
    setBusy("ALL"); setActionError("");
    const result = await pm.notifications.markAllAsRead();
    if (!result.success) setActionError(result.message ?? "Unable to mark all notifications as read.");
    else setItems((old) => old.map((entry) => ({ ...entry, isRead: true, readAt: entry.readAt ?? new Date().toISOString() })));
    setBusy("");
  }

  return <main className="pm-module">
    <PmPageHeader title="PM Notification" description="Monitor maintenance reminders, overdue alerts and workflow updates." action={<button className="pm-btn pm-btn-secondary" onClick={() => void load()}>↻ Refresh</button>} />
    <section className="pm-kpi-grid">
      <div className="pm-kpi"><div className="pm-kpi-label">TOTAL NOTIFICATIONS</div><div className="pm-kpi-value">{items.length}</div><div className="pm-kpi-foot">All notifications</div></div>
      <div className="pm-kpi"><div className="pm-kpi-label">UNREAD</div><div className="pm-kpi-value">{unreadCount}</div><div className="pm-kpi-foot">Require attention</div></div>
      <div className="pm-kpi"><div className="pm-kpi-label">READ</div><div className="pm-kpi-value">{items.length - unreadCount}</div><div className="pm-kpi-foot">Already reviewed</div></div>
      <div className="pm-kpi"><div className="pm-kpi-label">LATEST UPDATE</div><div className="pm-kpi-value" style={{ fontSize: 16 }}>{items[0] ? formatDateTime(items[0].createdAt).split(",")[0] : "—"}</div><div className="pm-kpi-foot">Most recent notification</div></div>
    </section>
    <section className="pm-panel"><div className="pm-panel-head"><div><div className="pm-panel-title">Notification Center</div><div className="pm-panel-subtitle">{unreadCount} unread notification(s)</div></div><div className="pm-toolbar"><select className="pm-select" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="ALL">All notifications</option><option value="UNREAD">Unread only</option><option value="READ">Read only</option></select><button className="pm-btn pm-btn-primary" disabled={unreadCount === 0 || busy === "ALL"} onClick={() => void markAllRead()}>{busy === "ALL" ? "Updating…" : "Mark all as read"}</button></div></div>
      {actionError ? <div className="pm-alert" style={{ margin: 14 }}>{actionError}</div> : null}
      <PmFeedback loading={loading} error={error} onRetry={() => void load()} empty={!loading && !error && filtered.length === 0} emptyText="There are no notifications in this view." />
      {!loading && !error ? filtered.map((item) => { const unread = !(item.isRead || item.readAt); return <article key={item.pmNotificationId} className={`pm-notification ${unread ? "unread" : ""}`}><span className="pm-notification-mark" /><div className="pm-notification-content"><div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}><div className="pm-notification-title">{item.title}</div><span className={`pm-status ${unread ? "pm-status-unread" : "pm-status-read"}`}>{unread ? "UNREAD" : "READ"}</span></div><div className="pm-notification-message">{item.message}</div><div className="pm-notification-time">{item.notificationType} · {formatDateTime(item.createdAt)}</div></div>{unread ? <button className="pm-btn pm-btn-secondary" disabled={busy === String(item.pmNotificationId)} onClick={() => void markRead(item)}>{busy === String(item.pmNotificationId) ? "…" : "Mark read"}</button> : null}</article>; }) : null}
    </section>
  </main>;
}
