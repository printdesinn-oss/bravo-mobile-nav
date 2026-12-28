export type TVisibilityLists = {
  type: string;
  whitelistTags: string;
  blacklistTags: string;
  whitelistGeo: string;
  blacklistGeo: string;
};

export type TTargetedConfig = { lists?: Partial<TVisibilityLists> };
