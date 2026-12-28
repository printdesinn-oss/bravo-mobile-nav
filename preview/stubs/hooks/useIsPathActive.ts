import { usePathname } from "@/i18n/routing";

export const useIsPathActive = () => {
  const pathname = usePathname();

  return {
    isPathActive: (path: string, keyToCheck?: string) => pathname === path.split(keyToCheck ? "?" : "#")[0]
  };
};
