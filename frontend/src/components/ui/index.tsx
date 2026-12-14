import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, X } from "lucide-react";
import React, { cloneElement, isValidElement, useRef } from "react";
import type {
  ButtonHTMLAttributes,
  ChangeEvent,
  InputHTMLAttributes,
  OptionHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { SelectOption } from "./select-option";

export { SelectOption };

const EMPTY_SELECT_VALUE = "__praxis_empty__";

type ExtractedSelectOption = {
  rawValue: string;
  encodedValue: string;
  label: ReactNode;
  disabled?: boolean;
};

function extractSelectOptions(children: ReactNode): ExtractedSelectOption[] {
  const options: ExtractedSelectOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === React.Fragment) {
      const fragmentProps = child.props as { children?: ReactNode };
      options.push(...extractSelectOptions(fragmentProps.children));
      return;
    }
    if (child.type === SelectOption || child.type === "option") {
      const optionProps = child.props as OptionHTMLAttributes<HTMLOptionElement>;
      const rawValue = optionProps.value !== undefined ? String(optionProps.value) : "";
      options.push({
        rawValue,
        encodedValue: rawValue === "" ? EMPTY_SELECT_VALUE : rawValue,
        label: optionProps.children ?? optionProps.label ?? rawValue,
        disabled: optionProps.disabled,
      });
    }
  });
  return options;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; unstyled?: boolean }>(
  function Button({ className = "", variant = "secondary", unstyled = false, ...props }, ref) {
    return <button ref={ref} className={unstyled ? className : `pi-button pi-button--${variant} ${className}`} {...props} />;
  },
);

export function Input({ className = "", unstyled = false, ...props }: React.ComponentPropsWithRef<"input"> & { unstyled?: boolean }) {
  return <input className={unstyled ? className : `pi-input ${className}`} {...props} />;
}

export function Checkbox({
  className = "",
  checked,
  defaultChecked,
  disabled,
  onChange,
  name,
  value,
  required,
  id,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <CheckboxPrimitive.Root
      id={id}
      name={name}
      value={value !== undefined ? String(value) : undefined}
      required={required}
      disabled={disabled}
      checked={checked}
      defaultChecked={defaultChecked}
      className={`pi-checkbox ${className}`.trim()}
      onCheckedChange={(state) => {
        const next = state === true;
        onChange?.({
          target: { checked: next, name: name ?? "" },
          currentTarget: { checked: next, name: name ?? "" },
        } as unknown as ChangeEvent<HTMLInputElement>);
      }}
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
      aria-describedby={props["aria-describedby"]}
      aria-invalid={props["aria-invalid"]}
      title={props.title}
    >
      <CheckboxPrimitive.Indicator className="pi-checkbox-indicator">
        <Check aria-hidden="true" size={13} strokeWidth={2.75} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export function Select({
  className = "",
  children,
  value,
  defaultValue,
  disabled,
  name,
  required,
  onChange,
  id,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  const options = extractSelectOptions(children);
  const hasEmptyOption = options.some((option) => option.rawValue === "");
  const encodeValue = (raw: SelectHTMLAttributes<HTMLSelectElement>["value"]): string | undefined => {
    if (raw === undefined || raw === null) return undefined;
    const text = String(raw);
    if (text === "") return hasEmptyOption ? EMPTY_SELECT_VALUE : "";
    return text;
  };

  const rootProps: React.ComponentProps<typeof SelectPrimitive.Root> = {
    disabled,
    name,
    required,
    onValueChange: (next) => {
      const decoded = next === EMPTY_SELECT_VALUE ? "" : next;
      onChange?.({
        target: { value: decoded, name: name ?? "" },
        currentTarget: { value: decoded, name: name ?? "" },
      } as unknown as ChangeEvent<HTMLSelectElement>);
    },
  };
  if (value !== undefined) {
    rootProps.value = encodeValue(value);
  } else if (defaultValue !== undefined) {
    rootProps.defaultValue = encodeValue(defaultValue);
  }

  return (
    <SelectPrimitive.Root {...rootProps}>
      <SelectPrimitive.Trigger
        id={id}
        className={`pi-select pi-select-trigger ${className}`.trim()}
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        aria-invalid={props["aria-invalid"]}
        title={props.title}
      >
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon className="pi-select-icon">
          <ChevronDown aria-hidden="true" size={15} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content className="pi-select-content" position="popper" sideOffset={4}>
          <SelectPrimitive.Viewport className="pi-select-viewport">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.encodedValue}
                value={option.encodedValue}
                disabled={option.disabled}
                className="pi-select-item"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="pi-select-indicator">
                  <Check aria-hidden="true" size={14} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`pi-textarea ${className}`} {...props} />;
}

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(function DropdownMenuSeparator({ className = "", ...props }, ref) {
  return <DropdownMenuPrimitive.Separator ref={ref} className={`pi-dropdown-separator ${className}`.trim()} {...props} />;
});

export function DropdownMenuContent({
  className = "",
  align = "end",
  sideOffset = 6,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        className={`pi-dropdown-content ${className}`.trim()}
        align={align}
        sideOffset={sideOffset}
        {...props}
      >
        {children}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
}

export function DropdownMenuItem({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>) {
  return <DropdownMenuPrimitive.Item className={`pi-dropdown-item ${className}`.trim()} {...props} />;
}

export function DropdownMenuCheckboxItem({
  className = "",
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem className={`pi-dropdown-item pi-dropdown-checkbox-item ${className}`.trim()} {...props}>
      <span className="pi-dropdown-check" aria-hidden="true">
        <DropdownMenuPrimitive.ItemIndicator className="pi-dropdown-indicator">
          <Check aria-hidden="true" size={13} strokeWidth={2.75} />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      <span className="pi-dropdown-label">{children}</span>
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

export function DisclosureSummary(_props: { children?: ReactNode; className?: string }): null {
  return null;
}

export function Disclosure({ className = "", children }: { className?: string; children?: ReactNode }) {
  let summaryContent: ReactNode = null;
  let summaryClassName = "";
  const contentChildren: ReactNode[] = [];
  React.Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === DisclosureSummary) {
      const summaryProps = child.props as { children?: ReactNode; className?: string };
      summaryContent = summaryProps.children;
      summaryClassName = summaryProps.className ?? "";
      return;
    }
    contentChildren.push(child);
  });
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className={`pi-dropdown-trigger ${className} ${summaryClassName}`.trim()}>
          {summaryContent}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{contentChildren}</DropdownMenuContent>
    </DropdownMenu>
  );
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

export function useDialogReturnFocus() {
  const trigger = useRef<HTMLElement | null>(null);
  function remember(element: HTMLElement) {
    trigger.current = element;
  }
  function restore(event: Event) {
    const target = trigger.current;
    trigger.current = null;
    if (target?.isConnected && !target.matches(":disabled")) {
      event.preventDefault();
      target.focus();
    }
  }
  return { remember, restore };
}

export function DialogContent({ title, description, closeLabel, children, kind = "dialog", editor, onCloseAutoFocus }: { title: string; description?: string; closeLabel: string; children: ReactNode; kind?: "dialog" | "drawer" | "wide"; editor?: "create" | "edit"; onCloseAutoFocus?: React.ComponentProps<typeof DialogPrimitive.Content>["onCloseAutoFocus"] }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="pi-overlay" />
      <DialogPrimitive.Content className={kind === "drawer" ? "pi-drawer" : kind === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog"} data-product-list-editor={editor} onCloseAutoFocus={onCloseAutoFocus}>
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
