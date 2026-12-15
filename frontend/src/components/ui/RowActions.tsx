import { MoreHorizontal } from "lucide-react";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./index";

export type RowAction = {
  key: string;
  label: string;
  ariaLabel?: string;
  onSelect: (trigger: HTMLElement) => void;
  danger?: boolean;
  disabled?: boolean;
};

export type RowActionsProps = {
  actions: RowAction[];
  moreLabel: string;
  maxVisible?: number;
};

export function RowActions({ actions, moreLabel, maxVisible = 3 }: RowActionsProps) {
  if (actions.length === 0) return null;
  const visible = actions.slice(0, maxVisible);
  const overflow = actions.slice(maxVisible);

  return (
    <div
      className="pi-row-actions"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") event.stopPropagation();
      }}
    >
      {visible.map((action) => (
        <button
          key={action.key}
          type="button"
          className={action.danger ? "pi-row-action pi-row-action--danger" : "pi-row-action"}
          disabled={action.disabled}
          aria-label={action.ariaLabel}
          onClick={(event) => {
            event.stopPropagation();
            action.onSelect(event.currentTarget);
          }}
        >
          {action.label}
        </button>
      ))}
      {overflow.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="pi-row-action pi-row-action-more"
              aria-label={moreLabel}
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal size={15} aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            {overflow.map((action) => (
              <DropdownMenuItem
                key={action.key}
                disabled={action.disabled}
                className={action.danger ? "pi-dropdown-item--danger" : undefined}
                onSelect={(event) => {
                  event.stopPropagation();
                  action.onSelect(event.currentTarget as HTMLElement);
                }}
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
