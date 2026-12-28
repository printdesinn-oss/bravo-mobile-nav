import type { Field } from "@puckeditor/core";
import type { TUploadedAsset } from "@/types/asset.types";

export const createImageSelectorField = (label: string): Field<TUploadedAsset | null> => ({
  type: "custom",
  label,
  render: () => <></>
});
