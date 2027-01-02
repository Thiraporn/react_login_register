import type { ReactNode } from "react";

interface PmPageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function PmPageHeader({ eyebrow = "PREVENTIVE MAINTENANCE", title, description, action }: PmPageHeaderProps) {
  return (
    <header className="pm-page-header">
      <div>
        <div className="pm-eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action ? <div className="pm-header-action">{action}</div> : null}
    </header>
  );
}
