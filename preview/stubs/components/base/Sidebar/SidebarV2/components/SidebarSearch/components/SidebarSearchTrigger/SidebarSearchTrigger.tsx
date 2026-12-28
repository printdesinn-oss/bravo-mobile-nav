import Button from "@/components/common/Button";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import type { TUploadedAsset } from "@/types/asset.types";
import styles from "../../../../sidebar-v2.module.scss";

type TProps = {
  label: string;
  icon?: TUploadedAsset | null;
  onClick: VoidFunction;
};

const SidebarSearchTrigger = ({ label, icon, onClick }: TProps) => (
  <Button
    className={styles.search}
    onClick={onClick}
    data-testid="sidebar-search-trigger"
  >
    <ImageWithFallback
      src={icon?.previewUrl ?? ""}
      alt=""
      width={20}
      height={20}
    />
    {label}
  </Button>
);

export default SidebarSearchTrigger;
