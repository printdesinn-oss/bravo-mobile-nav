"use client";

import HeaderV2 from "@/components/base/Header/HeaderV2";
import type { THeaderVersionProps } from "@/components/base/Header/types";
import { useVersionViewport } from "@/hooks/useVersionViewport";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import MobileHeader from "./components/MobileHeader";
import styles from "./header.module.scss";

/** Up to 767px: the new mobile header. From 768px: Header V2 with no changes. Both read the Header V2 settings. */
const Header = (props: THeaderVersionProps) => {
  const { header } = useGlobalConfig();
  const { isMobileRendered, isDesktopRendered } = useVersionViewport(header?.editMode);

  if (props.isMinimal) {
    return <HeaderV2 {...props} />;
  }

  return (
    <>
      {isMobileRendered && (
        <div className={styles.mobile}>
          <MobileHeader />
        </div>
      )}
      {isDesktopRendered && (
        <div className={styles.desktop}>
          <HeaderV2 {...props} />
        </div>
      )}
    </>
  );
};

export default Header;
