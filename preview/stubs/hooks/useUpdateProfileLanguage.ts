import type { TLocaleOption } from "@/types/language.types";

type TOptions = {
  language: { value: string };
  applyLanguage: (locale: string) => void;
};

export const useUpdateProfileLanguage = ({ applyLanguage }: TOptions) => ({
  updateProfileLanguage: (option: TLocaleOption) => applyLanguage(option.locale)
});
