import type { TGlobalMobileNavigationProps } from "@/config/global-components/types";
import type { TTargetedConfig } from "@/config/types/visibility-lists.types";
import {
  BageLabelType,
  FunMenuAudience,
  FunMenuCardTone,
  FunMenuNotificationSource,
  FunMenuRowType,
  MobileNavigationVersion
} from "@/enums/mobile-nav.enums";
import type { TUploadedAsset } from "@/types/asset.types";
import type { TCardWithAction } from "@/types/card-action.types";

export type TFunMenuNode = TTargetedConfig &
  TCardWithAction & {
    name: string;
    audience: FunMenuAudience;
    isForRegistered: boolean;
  };

export type TFunMenuMarks = {
  labelText: string;
  labelType: BageLabelType;
  notification: FunMenuNotificationSource;
};

export type TFunMenuIcon = TFunMenuNode &
  TFunMenuMarks & {
    icon: TUploadedAsset | null;
  };

export type TFunMenuCard = TFunMenuNode &
  TFunMenuMarks & {
    image: TUploadedAsset | null;
    tone: FunMenuCardTone;
  };

export type TFunMenuBanner = TFunMenuNode & {
  image: TUploadedAsset | null;
};

export type TFunMenuRowContent = {
  type: FunMenuRowType;
  icons: TFunMenuIcon[];
  cards: TFunMenuCard[];
  banner: TFunMenuBanner;
};

export type TFunMenuRow = {
  title: string;
  content: TFunMenuRowContent;
};

export type TFunMenuLevelCard = {
  isHidden: boolean;
  label: string;
  noStatusText: string;
  buttonText: string;
  buttonUrl: string;
};

export type TFunMenuNotice = {
  isHidden: boolean;
  title: string;
  titleWithName: string;
  text: string;
  textWithEmail: string;
  buttonText: string;
};

export type TFunMenuSignUp = {
  isHidden: boolean;
  text: string;
  url: string;
};

export type TFunMenuConfig = {
  isHidden: boolean;
  isPreviewOpen: boolean;
  isPreviewReturningGuest: boolean;
  title: string;
  description: string;
  openLabel: string;
  closeLabel: string;
  coinImage: TUploadedAsset | null;
  coinOpenImage: TUploadedAsset | null;
  levelCard: TFunMenuLevelCard;
  rows: TFunMenuRow[];
  notice: TFunMenuNotice;
  signUp: TFunMenuSignUp;
};

export type TMobileNavigationCover = TCardWithAction & {
  isHidden: boolean;
  label: string;
  image: TUploadedAsset | null;
};

export type TMobileNavigationV3Settings = {
  signInIcon: TUploadedAsset | null;
  cover: TMobileNavigationCover;
  funMenu: TFunMenuConfig;
};

/** Merged into TGlobalMobileNavigationProps by integration/. */
export type TMobileNavigationV3Props = {
  version?: MobileNavigationVersion;
  MobileNavigationV3?: TMobileNavigationV3Settings;
};

export type TMobileNavigationConfig = TGlobalMobileNavigationProps & TMobileNavigationV3Props;
