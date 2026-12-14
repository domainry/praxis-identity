import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React, { useState } from "react";
import {
  Button,
  Checkbox,
  Disclosure,
  DisclosureSummary,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Select,
  SelectOption,
} from "./components/ui";

describe("Radix UI primitives", () => {
  it("renders Select with Radix combobox, supports empty-string options, and emits no native select/option tags", async () => {
    const emitted: string[] = [];
    function Harness() {
      const [value, setValue] = useState("");
      return (
        <Select
          id="status-select"
          aria-label="Status"
          value={value}
          onChange={(event) => {
            emitted.push(event.target.value);
            setValue(event.target.value);
          }}
        >
          <SelectOption value="">Not assigned</SelectOption>
          <SelectOption value="active">Active</SelectOption>
          <SelectOption value="revoked">Revoked</SelectOption>
        </Select>
      );
    }

    render(<Harness />);
    assert.equal(document.querySelectorAll("select").length, 0);
    assert.equal(document.querySelectorAll("option").length, 0);

    const trigger = screen.getByRole("combobox", { name: "Status" });
    assert.equal(trigger.textContent?.includes("Not assigned"), true);

    fireEvent.click(trigger);
    fireEvent.click(await screen.findByRole("option", { name: "Active" }));
    assert.equal(trigger.textContent?.includes("Active"), true);

    fireEvent.click(trigger);
    fireEvent.click(await screen.findByRole("option", { name: "Not assigned" }));
    assert.equal(trigger.textContent?.includes("Not assigned"), true);
    assert.deepEqual(emitted, ["active", ""]);
  });

  it("renders Checkbox with Radix checkbox primitive and emits compatible onChange events", () => {
    const emitted: boolean[] = [];
    function Harness() {
      const [checked, setChecked] = useState(false);
      return (
        <label>
          <Checkbox
            aria-label="Enable MFA"
            checked={checked}
            onChange={(event) => {
              emitted.push(event.target.checked);
              setChecked(event.target.checked);
            }}
          />
          Enable MFA
        </label>
      );
    }

    render(<Harness />);
    assert.equal(document.querySelectorAll('input[type="checkbox"]').length, 0);

    const box = screen.getByRole("checkbox", { name: "Enable MFA" });
    assert.equal(box.getAttribute("aria-checked"), "false");

    fireEvent.click(box);
    assert.equal(box.getAttribute("aria-checked"), "true");

    fireEvent.click(box);
    assert.equal(box.getAttribute("aria-checked"), "false");
    assert.deepEqual(emitted, [true, false]);
  });

  it("renders DropdownMenu and Disclosure without native details/summary tags and closes on Escape", async () => {
    function Harness() {
      const [visible, setVisible] = useState(true);
      return (
        <div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>Columns</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuCheckboxItem
                checked={visible}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(next) => setVisible(Boolean(next))}
              >
                Thumbprint
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Disclosure>
            <DisclosureSummary>More</DisclosureSummary>
            <span>Menu Body</span>
          </Disclosure>
        </div>
      );
    }

    render(<Harness />);
    assert.equal(document.querySelectorAll("details").length, 0);
    assert.equal(document.querySelectorAll("summary").length, 0);

    const trigger = screen.getByRole("button", { name: "Columns" });
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    const item = await screen.findByRole("menuitemcheckbox", { name: "Thumbprint" });
    assert.equal(item.getAttribute("aria-checked"), "true");

    fireEvent.click(item);
    assert.equal(item.getAttribute("aria-checked"), "false");

    fireEvent.keyDown(item, { key: "Escape" });
    await waitFor(() => assert.equal(screen.queryByRole("menu"), null));
  });
});
