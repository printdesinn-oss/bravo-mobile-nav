import type { RootState } from "@/lib/redux/store";

export const selectUserdata = (state: RootState) => state.userDetails;
