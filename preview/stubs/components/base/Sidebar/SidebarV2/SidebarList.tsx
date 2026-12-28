import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Link, usePathname } from "@/i18n/routing";
import styles from "./sidebar-v2.module.scss";

type TProps = {
  title: string;
  items: { label: string; path: string; icon: string }[];
};

export const SidebarTitle = ({ title }: { title: string }) => <div className={styles.title}>{title}</div>;

export const SidebarItems = ({ items }: Pick<TProps, "items">) => {
  const pathname = usePathname();

  return items.map(({ label, path, icon }) => (
    <Link
      key={label}
      href={path}
      className={styles.item}
      data-active={pathname === path || undefined}
    >
      <ImageWithFallback
        src={icon}
        alt=""
        width={20}
        height={20}
      />
      {label}
    </Link>
  ));
};
