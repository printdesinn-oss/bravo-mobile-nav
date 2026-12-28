import type { Field } from "@puckeditor/core";

export const createTranslatableTextField = ({ label }: { label: string }): Field<string> => ({ type: "text", label });
