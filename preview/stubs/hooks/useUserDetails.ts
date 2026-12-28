import { selectUserdata } from "@/lib/redux/features/userDetails/selectors";
import { useAppSelector } from "@/lib/redux/hook";

export const useUserDetails = () => {
  const user = useAppSelector(selectUserdata);

  return { isUserLoggedIn: !!user, isLoading: false, tags: [] as string[] };
};
