import Image, { ImageProps } from "next/image";
import type { TSrcsetItem } from "@/types/asset.types";

type TProps = Omit<ImageProps, "style"> & { srcset?: TSrcsetItem[] };

/** Like the original, it ignores `style`. */
const ImageWithFallback = ({ srcset, src, alt = "", ...props }: TProps) => (
  <Image
    {...props}
    src={srcset?.[0]?.url ?? src}
    alt={alt}
  />
);

export default ImageWithFallback;
