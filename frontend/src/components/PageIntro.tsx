import React, { type ReactNode } from "react";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).filter(Boolean).join("\n");
  if (React.isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children);
  return "";
}

export function PageIntro({ title, description, help, scope, children }: {
  title: string;
  description: string;
  help: string;
  scope: string;
  children: ReactNode;
}) {
  const details = extractText(children).trim();
  const tipText = [description, scope, details].filter(Boolean).join("\n\n");
  return <div className="pi-page-intro">
    <span className="praxis-title">
      <h1>{title}</h1>
      {tipText ? <praxis-tip label={title || help} text={tipText} /> : null}
    </span>
  </div>;
}
