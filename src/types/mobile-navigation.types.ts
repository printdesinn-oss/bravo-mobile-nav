import type { TGlobalMobileNavigationProps } from "@/config/global-components/types";
import type { TTargetedConfig } from "@/config/types/visibility-lists.types";
import {
  FunMenuAudience,
  FunMenuCardTone,
  FunMenuOfferPosition,
  MobileNavigationVersion
} from "@/enums/mobile-nav.enums";
import type { TUploadedAsset } from "@/types/asset.types";
import type { TCardWithAction } from "@/types/card-action.types";

export type TFunMenuNode = TTargetedConfig & {
  audience: FunMenuAudience;
};

export type TFunMenuEntry = TFunMenuNode &
  TCardWithAction & {
    label: string;
    icon: TUploadedAsset | null;
    badge?: string;
  };

export type TFunMenuSection = {
  title: string;
  audience: FunMenuAudience;
  items: TFunMenuEntry[];
};

export type TFunMenuGameCard = TFunMenuNode &
  TCardWithAction & {
    title: string;
    image: TUploadedAsset | null;
    tone: FunMenuCardTone;
  };

export type TFunMenuOffer = TFunMenuNode &
  TCardWithAction & {
    altText: string;
    image: TUploadedAsset | null;
    position: FunMenuOfferPosition;
  };

export type TFunMenuLevelCard = {
  isHidden: boolean;
  label: string;
  buttonText: string;
  buttonUrl: string;
};

export type TFunMenuNotice = {
  isHidden: boolean;
  title: string;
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
  sections: TFunMenuSection[];
  gameCards: TFunMenuGameCard[];
  offers: TFunMenuOffer[];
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
