export const isSidebarNodeVisible = (node: object | undefined, isAuthedUser: boolean): boolean =>
  !!node || isAuthedUser;
