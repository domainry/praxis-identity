import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, Minus, PanelRightClose, X } from "lucide-react";
import React, { cloneElement, createContext, isValidElement, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
export {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
  PaginationBar,
  type PageSizeOption,
  type PaginationBarProps,
} from "./PaginationBar";
export { RowActions, type RowAction, type RowActionsProps } from "./RowActions";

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
  if (props.type === "datetime-local") {
    const { id, value, name, min, max, required, disabled, onChange } = props;
    return <praxis-date config={{
      mode: "datetime-local", id, name, required, disabled, label: props["aria-label"],
      value: value?.toString(), min: min?.toString(), max: max?.toString(),
      onPick(next: string) {
        const target = { value: next, name, id };
        onChange?.({ target, currentTarget: target } as ChangeEvent<HTMLInputElement>);
      },
    }} />;
  }
  return <input className={unstyled ? className : `pi-input ${className}`} {...props} />;
}

export function Checkbox({
  className = "",
  checked,
  indeterminate = false,
  defaultChecked,
  disabled,
  onChange,
  name,
  value,
  required,
  id,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { indeterminate?: boolean }) {
  const resolvedChecked = indeterminate ? "indeterminate" : checked;
  return (
    <CheckboxPrimitive.Root
      id={id}
      name={name}
      value={value !== undefined ? String(value) : undefined}
      required={required}
      disabled={disabled}
      checked={resolvedChecked}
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
        {indeterminate ? <Minus aria-hidden="true" size={13} strokeWidth={2.75} /> : <Check aria-hidden="true" size={13} strokeWidth={2.75} />}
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
  const describedBy = [error ? errorId : undefined, help ? helpId : undefined].filter(Boolean).join(" ") || undefined;
  const control = isValidElement<{ "aria-describedby"?: string; "aria-invalid"?: boolean | "true" | "false" }>(children)
    ? cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined,
        // Mark the control invalid whenever the field shows an error so the red border style applies.
        "aria-invalid": error ? true : children.props["aria-invalid"],
      })
    : children;
  return (
    <div className="pi-field">
      {help ? (
        <span className="praxis-title">
          <label className="pi-label" htmlFor={htmlFor}>{label}</label>
          <praxis-tip label={label} text={help} description-id={helpId} />
        </span>
      ) : (
        <label className="pi-label" htmlFor={htmlFor}>{label}</label>
      )}
      {control}
      {error ? <p className="pi-field-error" id={errorId} role="alert">{error}</p> : null}
    </div>
  );
}

const INSPECTOR_WIDTH_KEY = "praxis.console.inspectorWidth";
const INSPECTOR_DEFAULT_WIDTH = 460;
const INSPECTOR_MIN_WIDTH = 340;
const INSPECTOR_MAX_WIDTH = 720;

const DialogContext = createContext<{ open?: boolean; onOpenChange?: (open: boolean) => void }>({});

function readInspectorWidth(): number {
  try {
    if (typeof window === "undefined") return INSPECTOR_DEFAULT_WIDTH;
    const raw = window.localStorage.getItem(INSPECTOR_WIDTH_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : NaN;
    if (Number.isFinite(parsed)) {
      return Math.min(INSPECTOR_MAX_WIDTH, Math.max(INSPECTOR_MIN_WIDTH, parsed));
    }
  } catch {
    // Ignore storage access failures in restricted environments.
  }
  return INSPECTOR_DEFAULT_WIDTH;
}

function writeInspectorWidth(width: number): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(INSPECTOR_WIDTH_KEY, String(Math.round(width)));
    }
  } catch {
    // Ignore storage access failures in restricted environments.
  }
}

export function Dialog({ open, onOpenChange, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} {...props}>
        {children}
      </DialogPrimitive.Root>
    </DialogContext.Provider>
  );
}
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

function InspectorPane({
  title,
  description,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  closeLabel: string;
  onClose?: () => void;
  children: ReactNode;
}) {
  const [width, setWidth] = useState<number>(readInspectorWidth);
  const [resizing, setResizing] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.praxisInspectorOpen = "true";
    document.documentElement.style.setProperty("--praxis-inspector-width", `${width}px`);
    return () => {
      delete document.documentElement.dataset.praxisInspectorOpen;
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.style.setProperty("--praxis-inspector-width", `${width}px`);
  }, [width]);

  useEffect(() => {
    if (typeof window === "undefined" || !onClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (document.querySelector('[role="alertdialog"], [role="dialog"]')) return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const startResize = (event: React.PointerEvent<HTMLDivElement>) => {
    if (typeof window === "undefined") return;
    event.preventDefault();
    setResizing(true);
    let latestWidth = width;
    const onPointerMove = (moveEvent: PointerEvent) => {
      const next = Math.min(
        INSPECTOR_MAX_WIDTH,
        Math.max(INSPECTOR_MIN_WIDTH, Math.round(window.innerWidth - moveEvent.clientX)),
      );
      latestWidth = next;
      setWidth(next);
    };
    const onPointerUp = () => {
      setResizing(false);
      writeInspectorWidth(latestWidth);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const resetWidth = () => {
    setWidth(INSPECTOR_DEFAULT_WIDTH);
    writeInspectorWidth(INSPECTOR_DEFAULT_WIDTH);
  };

  const pane = (
    <aside
      className="praxis-inspector-pane pi-inspector-pane"
      role="complementary"
      aria-label={title}
      style={{ width: `min(${width}px, 100vw)` }}
    >
      <div
        className="praxis-inspector-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label={title}
        data-resizing={resizing ? "true" : undefined}
        onPointerDown={startResize}
        onDoubleClick={resetWidth}
      />
      <div className="pi-dialog-heading">
        <div>
          <h2 className="pi-dialog-title">{title}</h2>
          {description ? <p className="pi-dialog-description">{description}</p> : null}
        </div>
        <button
          type="button"
          className="pi-inspector-collapse"
          aria-label={closeLabel}
          onClick={() => onClose?.()}
        >
          <PanelRightClose aria-hidden="true" size={16} />
          <span>{closeLabel}</span>
        </button>
      </div>
      {children}
    </aside>
  );

  if (typeof document === "undefined") return pane;
  return createPortal(pane, document.body);
}

export function DialogContent({ title, description, closeLabel, children, kind = "dialog", editor, onCloseAutoFocus }: { title: string; description?: string; closeLabel: string; children: ReactNode; kind?: "dialog" | "drawer" | "wide"; editor?: "create" | "edit"; onCloseAutoFocus?: React.ComponentProps<typeof DialogPrimitive.Content>["onCloseAutoFocus"] }) {
  const dialogContext = useContext(DialogContext);
  if (kind === "drawer") {
    if (dialogContext.open === false) return null;
    return (
      <InspectorPane
        title={title}
        description={description}
        closeLabel={closeLabel}
        onClose={() => dialogContext.onOpenChange?.(false)}
      >
        {children}
      </InspectorPane>
    );
  }
  const wrapBody = !editor;
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="pi-overlay" />
      <DialogPrimitive.Content className={kind === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog"} data-product-list-editor={editor} onCloseAutoFocus={onCloseAutoFocus}>
        <div className="pi-dialog-heading">
          <div>
            <DialogPrimitive.Title className="pi-dialog-title">{title}</DialogPrimitive.Title>
            {description ? <DialogPrimitive.Description className="pi-dialog-description">{description}</DialogPrimitive.Description> : null}
          </div>
          <DialogPrimitive.Close className="pi-icon-button" aria-label={closeLabel}><X aria-hidden="true" size={18} /></DialogPrimitive.Close>
        </div>
        {wrapBody ? <div className="pi-dialog-body">{children}</div> : children}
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
        <div className="pi-dialog-heading">
          <div>
            <AlertDialogPrimitive.Title className="pi-dialog-title">{title}</AlertDialogPrimitive.Title>
            <AlertDialogPrimitive.Description className="pi-dialog-description">{description}</AlertDialogPrimitive.Description>
          </div>
        </div>
        <div className="pi-dialog-body">{children}</div>
      </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
  );
}
