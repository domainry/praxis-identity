import React from "react";
import type { OptionHTMLAttributes } from "react";

export function SelectOption(props: OptionHTMLAttributes<HTMLOptionElement>) {
  return <option {...props} />;
}
