import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Paths } from "@/enums";
import { Link } from "@/i18n/routing";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";

const HeaderLogo = ({ className }: { className?: string }) => {
  const { header } = useGlobalConfig();

  return (
    <Link
      href={Paths.Base}
      data-testid="header-logo"
    >
      <ImageWithFallback
        className={className}
        src={header?.HeaderV2?.logoImage?.previewUrl ?? ""}
        alt={header?.HeaderV2?.altText ?? ""}
        width={115}
        height={25}
      />
    </Link>
  );
};

export default HeaderLogo;
