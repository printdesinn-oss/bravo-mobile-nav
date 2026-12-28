import type { MouseEvent } from "react";
import { useRouter } from "@/i18n/routing";

export const useButtonNavigation = (url = "") => {
  const router = useRouter();

  return (event?: MouseEvent<HTMLButtonElement>) => {
    if (url && !event?.defaultPrevented) {
      router.push(url);
    }
  };
};
