import type { Field } from "@puckeditor/core";

export const createToggleField = (label: string): Field<boolean> => ({
  type: "radio",
  label,
  options: [
    { label: "Yes", value: true },
    { label: "No", value: false }
  ]
});
