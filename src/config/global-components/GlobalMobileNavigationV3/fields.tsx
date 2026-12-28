import type { ArrayField, Field, ObjectField, SelectField } from "@puckeditor/core";
import { MAX_CARDS, MAX_ICONS } from "@/components/base/FunMenu/helpers";
import type { TPuckFieldDef } from "@/components/puck/ConditionalField/types";
import { CardActionTypes, FieldTypes } from "@/config/enums";
import { createCardActionTypeField } from "@/config/fields/card-action-type-field";
import { createConditionalField } from "@/config/fields/conditional-field";
import { createImageSelectorField } from "@/config/fields/image-selector-field";
import { createToggleField } from "@/config/fields/toggle-field";
import { createTranslatableTextField } from "@/config/fields/translatable-text-field";
import { createVisibilityListsField } from "@/config/fields/visibility-lists-field";
import {
  BageLabelType,
  FunMenuAudience,
  FunMenuCardTone,
  FunMenuNotificationSource,
  FunMenuRowType,
  MobileNavigationVersion
} from "@/enums/mobile-nav.enums";
import type {
  TFunMenuBanner,
  TFunMenuCard,
  TFunMenuConfig,
  TFunMenuIcon,
  TFunMenuRow,
  TFunMenuRowContent,
  TMobileNavigationCover,
  TMobileNavigationV3Settings
} from "@/types/mobile-navigation.types";
import { FUN_MENU_CARD_DEFAULTS, FUN_MENU_ICON_DEFAULTS, FUN_MENU_ROW_DEFAULTS } from "./defaults";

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

const createNodeFields = (nameLabel: string) => ({
  lists: createVisibilityListsField(),
  audience: createAudienceField(),
  isForRegistered: createToggleField(
    "Only for registered users: a new guest goes to sign up, a guest with an account goes to login"
  ),
  name: createTranslatableTextField({ label: nameLabel }),
  // An empty link makes the item not clickable.
  actionTypeSettings: createCardActionTypeField({
    label: "⚙️ Press: an empty URL makes it not clickable",
    actionTypes: ALL_ACTIONS
  })
});

const createMarksFields = () => ({
  labelText: createTranslatableTextField({ label: "Label: a short word, empty hides it" }),
  labelType: {
    type: FieldTypes.Select,
    label: "Label type",
    options: [
      { label: "Type 1", value: BageLabelType.Type1 },
      { label: "Type 2", value: BageLabelType.Type2 },
      { label: "Type 3", value: BageLabelType.Type3 },
      { label: "Type 4", value: BageLabelType.Type4 }
    ]
  } as SelectField,
  notification: {
    type: FieldTypes.Select,
    label: "Notification badge",
    options: [
      { label: "No badge", value: FunMenuNotificationSource.None },
      { label: "Bonuses to claim or activate", value: FunMenuNotificationSource.Bonuses },
      { label: "Unread inbox messages", value: FunMenuNotificationSource.Inbox }
    ]
  } as SelectField
});

const iconsField: ArrayField<TFunMenuIcon[]> = {
  type: FieldTypes.Array,
  label: `Icons (up to ${MAX_ICONS})`,
  max: MAX_ICONS,
  arrayFields: {
    ...createNodeFields("Name"),
    icon: createImageSelectorField("Icon (square, 88px with a 12px bleed)"),
    ...createMarksFields()
  },
  defaultItemProps: FUN_MENU_ICON_DEFAULTS,
  getItemSummary: ({ name }, index = 0) => name || `Icon ${index + 1}`
};

const cardsField: ArrayField<TFunMenuCard[]> = {
  type: FieldTypes.Array,
  label: `Cards (up to ${MAX_CARDS})`,
  max: MAX_CARDS,
  arrayFields: {
    ...createNodeFields("Name"),
    image: createImageSelectorField("Background image"),
    tone: {
      type: FieldTypes.Select,
      label: "Background colour",
      options: [
        { label: "Blue", value: FunMenuCardTone.Blue },
        { label: "Green", value: FunMenuCardTone.Green }
      ]
    },
    ...createMarksFields()
  },
  defaultItemProps: FUN_MENU_CARD_DEFAULTS,
  getItemSummary: ({ name }, index = 0) => name || `Card ${index + 1}`
};

const bannerField: ObjectField<TFunMenuBanner> = {
  type: FieldTypes.Object,
  label: "Banner",
  objectFields: {
    ...createNodeFields("Name (read by screen readers)"),
    image: createImageSelectorField("Image")
  }
};

const rowsField: ArrayField<TFunMenuRow[]> = {
  type: FieldTypes.Array,
  label: "Rows: drag to change the order",
  arrayFields: {
    title: createTranslatableTextField({ label: "Name (read by screen readers)" }),
    content: createConditionalField<TFunMenuRowContent>("Row", {
      discriminatorKey: "type",
      defaultValue: FunMenuRowType.Icons,
      discriminatorField: {
        type: FieldTypes.Radio,
        label: "Row type",
        options: [
          { label: "1: icons", value: FunMenuRowType.Icons },
          { label: "2: cards", value: FunMenuRowType.Cards },
          { label: "3: banner", value: FunMenuRowType.Banner }
        ]
      },
      variants: {
        [FunMenuRowType.Icons]: { fields: { icons: iconsField as unknown as TPuckFieldDef } },
        [FunMenuRowType.Cards]: { fields: { cards: cardsField as unknown as TPuckFieldDef } },
        [FunMenuRowType.Banner]: { fields: { banner: bannerField as unknown as TPuckFieldDef } }
      }
    })
  },
  defaultItemProps: FUN_MENU_ROW_DEFAULTS,
  getItemSummary: ({ title, content }, index = 0) => `${title || `Row ${index + 1}`} (${content?.type})`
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
        noStatusText: createTranslatableTextField({ label: "Text for a player with no status" }),
        buttonText: createTranslatableTextField({ label: "Button text" }),
        buttonUrl: createUrlField("Button URL")
      }
    },
    rows: rowsField,
    notice: {
      type: FieldTypes.Object,
      label: "Notice for a guest with an account",
      objectFields: {
        isHidden: createToggleField("Hide"),
        title: createTranslatableTextField({ label: "Title when the name is unknown" }),
        titleWithName: createTranslatableTextField({ label: "Title with the name: use {name}" }),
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
