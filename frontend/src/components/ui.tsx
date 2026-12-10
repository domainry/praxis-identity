import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import React, { cloneElement, isValidElement } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export const Button = React.forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }>(
  function Button({ className = "", variant = "secondary", ...props }, ref) {
    return <button ref={ref} className={`pi-button pi-button--${variant} ${className}`} {...props} />;
  },
);

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`pi-input ${className}`} {...props} />;
}

export function Checkbox({ className = "", ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <input type="checkbox" className={`pi-checkbox ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`pi-select ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`pi-textarea ${className}`} {...props} />;
}

export function Badge({ tone, children }: { tone: "success" | "danger" | "warning" | "neutral"; children: ReactNode }) {
  return <span className={`pi-badge pi-badge--${tone}`}>{children}</span>;
}

export function Field({ label, help, error, htmlFor, children }: { label: string; help?: string; error?: string; htmlFor: string; children: ReactNode }) {
  const helpId = `${htmlFor}-help`;
  const errorId = `${htmlFor}-error`;
  const describedBy = error ? errorId : help ? helpId : undefined;
  const control = isValidElement<{ "aria-describedby"?: string }>(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined,
      })
    : children;
  return (
    <div className="pi-field">
      <label className="pi-label" htmlFor={htmlFor}>{label}</label>
      {control}
      {error ? <p className="pi-field-error" id={errorId} role="alert">{error}</p> : help ? <p className="pi-field-help" id={helpId}>{help}</p> : null}
    </div>
  );
}

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ title, description, closeLabel, children, kind = "dialog" }: { title: string; description?: string; closeLabel: string; children: ReactNode; kind?: "dialog" | "drawer" | "wide" }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="pi-overlay" />
      <DialogPrimitive.Content className={kind === "drawer" ? "pi-drawer" : kind === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog"}>
        <div className="pi-dialog-heading">
          <div>
            <DialogPrimitive.Title className="pi-dialog-title">{title}</DialogPrimitive.Title>
            {description ? <DialogPrimitive.Description className="pi-dialog-description">{description}</DialogPrimitive.Description> : null}
          </div>
          <DialogPrimitive.Close className="pi-icon-button" aria-label={closeLabel}><X aria-hidden="true" size={18} /></DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
export const AlertDialogCancel = AlertDialogPrimitive.Cancel;
export const AlertDialogAction = AlertDialogPrimitive.Action;

export function AlertDialogContent({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className="pi-overlay" />
      <AlertDialogPrimitive.Content className="pi-alert-dialog">
        <AlertDialogPrimitive.Title className="pi-dialog-title">{title}</AlertDialogPrimitive.Title>
        <AlertDialogPrimitive.Description className="pi-dialog-description">{description}</AlertDialogPrimitive.Description>
        {children}
      </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
  );
}
