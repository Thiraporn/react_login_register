interface PmFeedbackProps {
  loading?: boolean;
  error?: string;
  empty?: boolean;
  emptyText?: string;
  onRetry?: () => void;
}

export default function PmFeedback({ loading, error, empty, emptyText = "No records found.", onRetry }: PmFeedbackProps) {
  if (loading) return <div className="pm-feedback"><span className="pm-spinner" />Loading data…</div>;
  if (error) return <div className="pm-feedback pm-feedback-error"><span>{error}</span>{onRetry ? <button className="pm-btn pm-btn-secondary" onClick={onRetry}>Retry</button> : null}</div>;
  if (empty) return <div className="pm-feedback">{emptyText}</div>;
  return null;
}
