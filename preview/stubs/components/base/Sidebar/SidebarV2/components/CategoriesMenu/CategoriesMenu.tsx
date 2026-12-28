import ImageWithFallback from "@/components/common/ImageWithFallback";
import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import styles from "../../sidebar-v2.module.scss";
import { SidebarItems, SidebarTitle } from "../../SidebarList";

const CategoriesMenu = () => {
  const { sidebarMenu } = useGlobalConfig();
  const { shortcuts = [], title = "", categories = [] } = sidebarMenu?.SidebarV2?.categoriesMenu ?? {};

  return (
    <div className={styles.block}>
      <SidebarItems items={shortcuts} />
      <SidebarTitle title={title} />
      <div
        className={styles.grid}
        data-testid="sidebar-categories-grid"
      >
        {categories.map(({ id, label, icon }) => (
          <span
            key={id}
            role="button"
            tabIndex={0}
            className={styles.tile}
          >
            <ImageWithFallback
              src={icon}
              alt=""
              width={48}
              height={48}
            />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default CategoriesMenu;
