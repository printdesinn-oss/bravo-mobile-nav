import type { TLocaleOption } from "@/types/language.types";

const LOCALES = [
  ["en-AU", "Australia", "English", "au"],
  ["en-CA", "Canada", "English", "ca"],
  ["de-DE", "Germany", "Deutsch", "de"],
  ["da-DK", "Denmark", "Dansk", "dk"],
  ["et-EE", "Estonia", "Eesti", "ee"],
  ["fi-FI", "Finland", "Suomi", "fi"],
  ["fr-FR", "France", "Français", "fr"],
  ["en-GB", "United Kingdom", "English", "gb"],
  ["el-GR", "Greece", "Ελληνικά", "gr"],
  ["hr-HR", "Croatia", "Hrvatski", "hr"],
  ["nl-NL", "Netherlands", "Nederlands", "nl"],
  ["nb-NO", "Norway", "Norsk", "no"],
  ["pl-PL", "Poland", "Polski", "pl"],
  ["sv-SE", "Sweden", "Svenska", "se"]
];

export const LOCALE_OPTIONS: TLocaleOption[] = LOCALES.map(([locale, market, language, country]) => ({
  locale,
  value: locale,
  marketTranslatedLabel: market,
  languageLabel: language,
  countryCode: country,
  flagImage: `/preview/flags/${country}.svg`
}));
