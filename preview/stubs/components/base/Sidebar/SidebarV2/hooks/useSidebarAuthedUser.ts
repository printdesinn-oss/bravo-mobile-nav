import { useUserDetails } from "@/hooks/useUserDetails";

export const useSidebarAuthedUser = (): boolean => useUserDetails().isUserLoggedIn;
