"use client";

import SidebarV2 from "@/components/base/Sidebar/SidebarV2";
import { useVersionViewport } from "@/hooks/useVersionViewport";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import MobileSidebar from "./components/MobileSidebar";
import styles from "./sidebar.module.scss";

/** Up to 767px: the new drawer. From 768px: Sidebar V2 with no changes. Both read the Sidebar V2 settings. */
const Sidebar = () => {
  const { sidebarMenu } = useGlobalConfig();
  const { isMobileRendered, isDesktopRendered } = useVersionViewport(sidebarMenu?.editMode);

  return (
    <>
      {isMobileRendered && (
        <div className={styles.mobile}>
          <MobileSidebar />
        </div>
      )}
      {isDesktopRendered && (
        <div className={styles.desktop}>
          <SidebarV2 />
        </div>
      )}
    </>
  );
};

export default Sidebar;
