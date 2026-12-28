import { useGlobalConfig } from "@/providers/GlobalConfigProvider";
import { SidebarItems, SidebarTitle } from "../../SidebarList";

const StandardMenu = () => {
  const { sidebarMenu } = useGlobalConfig();
  const { title = "", items = [] } = sidebarMenu?.SidebarV2?.standardMenu ?? {};

  return (
    <div data-testid="sidebar-standard-menu">
      <SidebarTitle title={title} />
      <SidebarItems items={items} />
    </div>
  );
};

export default StandardMenu;
