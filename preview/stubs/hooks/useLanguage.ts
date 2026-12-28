import { useState } from "react";

export const useLanguage = () => {
  const [locale, applyLanguage] = useState("en-GB");

  return { language: { value: locale }, applyLanguage };
};
