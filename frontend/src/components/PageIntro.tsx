import { CircleHelp } from "lucide-react";
import React, { useId, useState, type ReactNode } from "react";

export function PageIntro({ title, description, help, scope, children }: {
  title: string;
  description: string;
  help: string;
  scope: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return <div className="pi-page-intro">
    <div>
      <h1>{title}</h1>
      <button type="button" className="pi-help-toggle" title={help} aria-label={help} aria-expanded={expanded}
        aria-controls={id} onClick={() => setExpanded(!expanded)}>
        <CircleHelp size={16} aria-hidden="true" />
      </button>
    </div>
    <p className="pi-page-description">{description}</p>
    <div className="pi-authority" hidden={!expanded} id={id}>
      <strong>{scope}</strong>
      {children}
    </div>
  </div>;
}
