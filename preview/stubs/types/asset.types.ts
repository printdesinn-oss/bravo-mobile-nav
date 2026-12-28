export type TSrcsetItem = { width: number; url: string };

export type TUploadedAsset = {
  originalName: string;
  previewUrl: string;
  srcset: TSrcsetItem[];
};
