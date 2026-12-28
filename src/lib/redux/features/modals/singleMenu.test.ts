import reducer, {
  setFunMenuOpen,
  setSideMenuOpen,
  toggleCustomerInbox,
  toggleSideMenu,
  toggleUserMenu
} from "@/lib/redux/features/modals/modalsSlice";

const getOpen = (...actions: Parameters<typeof reducer>[1][]) =>
  Object.entries(actions.reduce(reducer, reducer(undefined, { type: "init" })))
    .filter(([, value]) => value === true)
    .map(([key]) => key);

describe("one menu at a time", () => {
  it.each([
    [toggleSideMenu(), "isSideMenuOpen"],
    [toggleUserMenu(), "isUserMenuOpen"],
    [toggleCustomerInbox(), "isCustomerInboxOpen"]
  ])("the Fun menu gives way to another menu", (action, key) => {
    expect(getOpen(setFunMenuOpen(true), action)).toEqual([key]);
    expect(getOpen(action, setFunMenuOpen(true))).toEqual(["isFunMenuOpen"]);
  });

  it("stays open when another menu only closes", () => {
    expect(getOpen(setFunMenuOpen(true), setSideMenuOpen(false))).toEqual(["isFunMenuOpen"]);
  });
});
