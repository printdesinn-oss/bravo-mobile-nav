import { Paths } from "@/enums";

export const useLoginUrl = (options?: { defaultPath?: string; isAuthenticated?: boolean }): string =>
  options?.defaultPath ?? Paths.Login;
