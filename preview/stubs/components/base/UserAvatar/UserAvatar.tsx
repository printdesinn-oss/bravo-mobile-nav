import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { AvatarSize } from "@/enums";

type TProps = { size: AvatarSize; alt: string; borderShadow?: boolean };

const UserAvatar = ({ size, alt, borderShadow }: TProps) => (
  <ImageWithFallback
    src="/preview/ava-lg.webp"
    alt={alt}
    width={size}
    height={size}
    data-border-shadow={borderShadow}
  />
);

export default UserAvatar;
