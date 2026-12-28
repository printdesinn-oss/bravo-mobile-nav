import type { ArrayField, Field, ObjectField, SelectField } from "@puckeditor/core";
import { DEFAULT_VISIBILITY_LISTS } from "@/config/constants";
import { CardActionTypes, FieldTypes } from "@/config/enums";
import { CARD_ACTION_TYPE_DEFAULTS, createCardActionTypeField } from "@/config/fields/card-action-type-field";
import { createImageSelectorField } from "@/config/fields/image-selector-field";
import { createToggleField } from "@/config/fields/toggle-field";
import { createTranslatableTextField } from "@/config/fields/translatable-text-field";
import { createVisibilityListsField } from "@/config/fields/visibility-lists-field";
import {
  FunMenuAudience,
  FunMenuCardTone,
  FunMenuOfferPosition,
  MobileNavigationVersion
} from "@/enums/mobile-nav.enums";
import type {
  TFunMenuConfig,
  TFunMenuEntry,
  TFunMenuGameCard,
  TFunMenuOffer,
  TFunMenuSection,
  TMobileNavigationCover,
  TMobileNavigationV3Settings
} from "@/types/mobile-navigation.types";

const ALL_ACTIONS = [CardActionTypes.Link, CardActionTypes.Modal, CardActionTypes.RandomGames];

const createUrlField = (label: string): Field<string> => ({
  type: FieldTypes.Text,
  label
});

const createAudienceField = (): SelectField => ({
  type: FieldTypes.Select,
  label: "Show to",
  options: [
    { label: "Everyone", value: FunMenuAudience.All },
    { label: "Logged in", value: FunMenuAudience.Authorized },
    { label: "Logged out: all", value: FunMenuAudience.LoggedOut },
    { label: "Logged out: new guest", value: FunMenuAudience.Guest },
    {
      label: "Logged out: has an account",
      value: FunMenuAudience.ReturningGuest
    }
  ]
});

const entriesField: ArrayField<TFunMenuEntry[]> = {
  type: FieldTypes.Array,
  label: "Entries",
  arrayFields: {
    lists: createVisibilityListsField(),
    audience: createAudienceField(),
    label: createTranslatableTextField({ label: "Label" }),
    icon: createImageSelectorField("Icon (square, 88px with a 12px bleed)"),
    badge: createTranslatableTextField({
      label: "Badge: a number or a short word"
    }),
    actionTypeSettings: createCardActionTypeField({ actionTypes: ALL_ACTIONS })
  },
  defaultItemProps: {
    lists: DEFAULT_VISIBILITY_LISTS,
    audience: FunMenuAudience.All,
    label: "",
    icon: null,
    badge: "",
    actionTypeSettings: CARD_ACTION_TYPE_DEFAULTS
  },
  getItemSummary: ({ label }, index = 0) => label || `Entry ${index + 1}`
};

const sectionsField: ArrayField<TFunMenuSection[]> = {
  type: FieldTypes.Array,
  label: "Rows of entries",
  arrayFields: {
    title: createTranslatableTextField({
      label: "Name (read by screen readers)"
    }),
    audience: createAudienceField(),
    items: entriesField
  },
  defaultItemProps: { title: "", audience: FunMenuAudience.All, items: [] },
  getItemSummary: ({ title }, index = 0) => title || `Row ${index + 1}`
};

const gameCardsField: ArrayField<TFunMenuGameCard[]> = {
  type: FieldTypes.Array,
  label: "Game cards",
  arrayFields: {
    lists: createVisibilityListsField(),
    audience: createAudienceField(),
    title: createTranslatableTextField({ label: "Title" }),
    image: createImageSelectorField("Image"),
    tone: {
      type: FieldTypes.Select,
      label: "Colour",
      options: [
        { label: "Blue", value: FunMenuCardTone.Blue },
        { label: "Green", value: FunMenuCardTone.Green }
      ]
    },
    actionTypeSettings: createCardActionTypeField({ actionTypes: ALL_ACTIONS })
  },
  defaultItemProps: {
    lists: DEFAULT_VISIBILITY_LISTS,
    audience: FunMenuAudience.All,
    title: "",
    image: null,
    tone: FunMenuCardTone.Blue,
    actionTypeSettings: CARD_ACTION_TYPE_DEFAULTS
  },
  getItemSummary: ({ title }, index = 0) => title || `Card ${index + 1}`
};

const offersField: ArrayField<TFunMenuOffer[]> = {
  type: FieldTypes.Array,
  label: "Banners",
  arrayFields: {
    lists: createVisibilityListsField(),
    audience: createAudienceField(),
    position: {
      type: FieldTypes.Select,
      label: "Position",
      options: [
        { label: "Top", value: FunMenuOfferPosition.Top },
        { label: "Bottom", value: FunMenuOfferPosition.Bottom }
      ]
    },
    altText: createTranslatableTextField({
      label: "Name (read by screen readers)"
    }),
    image: createImageSelectorField("Image"),
    actionTypeSettings: createCardActionTypeField({ actionTypes: ALL_ACTIONS })
  },
  defaultItemProps: {
    lists: DEFAULT_VISIBILITY_LISTS,
    audience: FunMenuAudience.All,
    position: FunMenuOfferPosition.Top,
    altText: "",
    image: null,
    actionTypeSettings: CARD_ACTION_TYPE_DEFAULTS
  },
  getItemSummary: ({ altText }, index = 0) => altText || `Banner ${index + 1}`
};

const funMenuField: ObjectField<TFunMenuConfig> = {
  type: FieldTypes.Object,
  label: "Fun menu",
  objectFields: {
    isHidden: createToggleField("Hide the Fun menu and the coin"),
    isPreviewOpen: createToggleField("Open in the builder"),
    isPreviewReturningGuest: createToggleField("Builder: show as a guest with an account"),
    title: createTranslatableTextField({ label: "Title" }),
    description: createTranslatableTextField({ label: "Description" }),
    openLabel: createTranslatableTextField({ label: "Coin label: open" }),
    closeLabel: createTranslatableTextField({ label: "Coin label: close" }),
    coinImage: createImageSelectorField("Coin: front"),
    coinOpenImage: createImageSelectorField("Coin: back (menu is open)"),
    levelCard: {
      type: FieldTypes.Object,
      label: "VIP level card",
      objectFields: {
        isHidden: createToggleField("Hide"),
        label: createTranslatableTextField({ label: "Label" }),
        buttonText: createTranslatableTextField({ label: "Button text" }),
        buttonUrl: createUrlField("Button URL")
      }
    },
    sections: sectionsField,
    gameCards: gameCardsField,
    offers: offersField,
    notice: {
      type: FieldTypes.Object,
      label: "Notice for a guest with an account",
      objectFields: {
        isHidden: createToggleField("Hide"),
        title: createTranslatableTextField({ label: "Title" }),
        text: createTranslatableTextField({
          label: "Text when the email is unknown"
        }),
        textWithEmail: createTranslatableTextField({
          label: "Text with the masked email: use {email}"
        }),
        buttonText: createTranslatableTextField({ label: "Button text" })
      }
    },
    signUp: {
      type: FieldTypes.Object,
      label: "Sign up button for a new guest",
      objectFields: {
        isHidden: createToggleField("Hide"),
        text: createTranslatableTextField({ label: "Text" }),
        url: createUrlField("URL")
      }
    }
  }
};

const coverField: ObjectField<TMobileNavigationCover> = {
  type: FieldTypes.Object,
  label: "Game cover on the left",
  objectFields: {
    isHidden: createToggleField("Hide"),
    label: createTranslatableTextField({
      label: "Name (read by screen readers)"
    }),
    image: createImageSelectorField("Cover (square)"),
    actionTypeSettings: createCardActionTypeField({ actionTypes: ALL_ACTIONS })
  }
};

export const mobileNavigationVersionField: SelectField = {
  type: FieldTypes.Select,
  label: "Version",
  options: [
    { label: "Version 1", value: MobileNavigationVersion.V1 },
    { label: "Version 3 (new mobile)", value: MobileNavigationVersion.V3 }
  ]
};

export const createMobileNavigationV3Fields = (): ObjectField<TMobileNavigationV3Settings> => ({
  type: FieldTypes.Object,
  label: "⚙️ Version 3 settings",
  objectFields: {
    signInIcon: createImageSelectorField("Sign in icon"),
    cover: coverField,
    funMenu: funMenuField
  }
});
